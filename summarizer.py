"""
The core of NewsLens: checks the input, asks the AI for a summary,
and then CHECKS the AI's supporting quotes against the original article.

The quote check is done by ordinary code, not by the AI. It can tell you
whether the quoted words exist in the article. It cannot tell you whether
the AI interpreted those words correctly; that is left to the reader.
"""

import json
import unicodedata

import anthropic

from prompts import OUTPUT_SCHEMA, SYSTEM_PROMPT, build_user_message

# ---------------------------------------------------------------------------
# Settings
# ---------------------------------------------------------------------------

DEFAULT_MODEL = "claude-haiku-5-5"
DEFAULT_EFFORT = "medium"
ALLOWED_EFFORTS = {"low", "medium", "high"}

MIN_ARTICLE_WORDS = 40
MAX_ARTICLE_WORDS = 15_000
MAX_HEADLINE_CHARS = 300
MAX_SOURCE_CHARS = 200
MIN_QUOTE_WORDS = 3  # shorter "quotes" match too easily to mean anything

# Official prices in US dollars per million tokens (input, output),
# from https://platform.claude.com/docs/en/about-claude/pricing, checked 2026-11-12.
# Used only to show an approximate cost on screen. Haiku 5.5's price is for
# prompts up to 100,000 tokens; NewsLens's 15,000-word limit stays under that.
PRICES_PER_MILLION = {
    "claude-haiku-5-5": (0.10, 0.50),
    "claude-sonnet-5-5": (2.00, 10.00),
    "claude-opus-5-5": (4.00, 20.00),
}

# For these models, if the AI's safety system declines a request, the API can
# automatically retry it on another suitable model ("server-side fallback").
# The model that actually answered is always shown on screen.
FALLBACK_MODELS = {"claude-sonnet-5-5", "claude-opus-5-5"}
FALLBACK_BETA = "server-side-fallback-2026-07-01"


class SummarizerError(Exception):
    """An error with a message that is safe and helpful to show the user."""

    def __init__(self, user_message: str, status: int = 502):
        super().__init__(user_message)
        self.user_message = user_message
        self.status = status


# ---------------------------------------------------------------------------
# Input checks
# ---------------------------------------------------------------------------

def validate_input(headline: str, source: str, article: str) -> list[str]:
    """Returns a list of problems with the user's input (empty if fine)."""
    problems = []
    if not headline.strip():
        problems.append("Please enter the article's headline.")
    elif len(headline) > MAX_HEADLINE_CHARS:
        problems.append(f"The headline is too long (maximum {MAX_HEADLINE_CHARS} characters).")
    if len(source) > MAX_SOURCE_CHARS:
        problems.append(f"The source name is too long (maximum {MAX_SOURCE_CHARS} characters).")

    words = len(article.split())
    if words == 0:
        problems.append("Please paste the article text.")
    elif words < MIN_ARTICLE_WORDS:
        problems.append(
            f"The article is very short ({words} words). Please paste at least "
            f"{MIN_ARTICLE_WORDS} words so there is enough to summarize."
        )
    elif words > MAX_ARTICLE_WORDS:
        problems.append(
            f"The article is too long ({words:,} words). The limit is "
            f"{MAX_ARTICLE_WORDS:,} words to keep costs predictable."
        )
    return problems


# ---------------------------------------------------------------------------
# Quote checking
# ---------------------------------------------------------------------------

# Characters treated as equivalent when comparing a quote with the article
# (curly vs. straight quotation marks, different dashes, special spaces).
_EQUIVALENT_CHARS = {
    "‘": "'", "’": "'", "‚": "'", "‛": "'", "′": "'",
    "“": '"', "”": '"', "„": '"', "‟": '"', "″": '"',
    "«": '"', "»": '"',
    "‐": "-", "‑": "-", "‒": "-", "–": "-", "—": "-", "―": "-",
    " ": " ", " ": " ", " ": " ",
    "…": "...",
}


def _normalize_with_map(text: str) -> tuple[str, list[int]]:
    """
    Makes text easier to compare: lowercase, one kind of quote mark and dash,
    and single spaces. Also returns, for each character of the result, the
    position of the character it came from in the original text, so a match
    can be highlighted in the original article.
    """
    out_chars: list[str] = []
    positions: list[int] = []
    previous_was_space = True  # also trims leading spaces
    for i, ch in enumerate(text):
        replacement = unicodedata.normalize("NFKC", _EQUIVALENT_CHARS.get(ch, ch)).lower()
        for c in replacement:
            if c.isspace():
                if previous_was_space:
                    continue
                c = " "
                previous_was_space = True
            else:
                previous_was_space = False
            out_chars.append(c)
            positions.append(i)
    # trim a trailing space
    if out_chars and out_chars[-1] == " ":
        out_chars.pop()
        positions.pop()
    return "".join(out_chars), positions


_STRIP_EDGES = " \"'.,;:"


def find_quote(article: str, quote: str) -> dict:
    """
    Looks for `quote` in `article`.

    Returns {"status": ..., "start": ..., "end": ...} where status is:
      "found"      - the quote's words appear in the article
                     (start/end give its position in the original text)
      "not_found"  - the quote could not be located
      "too_short"  - the quote is too short to be a meaningful check
    """
    norm_article, positions = _normalize_with_map(article)
    norm_quote, _ = _normalize_with_map(quote)

    if len(norm_quote.split()) < MIN_QUOTE_WORDS:
        return {"status": "too_short", "start": None, "end": None}

    # Try the quote as given, then without surrounding quote marks/punctuation
    # (the AI sometimes adds or drops these at the edges).
    for candidate in (norm_quote, norm_quote.strip(_STRIP_EDGES)):
        if not candidate:
            continue
        index = norm_article.find(candidate)
        if index != -1:
            start = positions[index]
            end = positions[index + len(candidate) - 1] + 1
            return {"status": "found", "start": start, "end": end}

    return {"status": "not_found", "start": None, "end": None}


def check_key_points(article: str, key_points: list) -> list[dict]:
    """Adds a quote check result (status + position) to each key point."""
    checked = []
    for point in key_points:
        quote = point.get("supporting_quote", "")
        match = find_quote(article, quote)
        checked.append({
            "point_en": point.get("point_en", ""),
            "point_es": point.get("point_es", ""),
            "supporting_quote": quote,
            "quote_status": match["status"],
            "quote_start": match["start"],
            "quote_end": match["end"],
        })
    return checked


# ---------------------------------------------------------------------------
# Talking to the paid Claude API (only used when NEWSLENS_MODE=api)
# ---------------------------------------------------------------------------

def estimate_cost_usd(model: str, input_tokens: int, output_tokens: int):
    """Approximate cost of one request, or None for an unknown model."""
    prices = PRICES_PER_MILLION.get(model)
    if prices is None:
        return None
    price_in, price_out = prices
    return (input_tokens * price_in + output_tokens * price_out) / 1_000_000


def _call_model(client, model: str, effort: str, headline: str, source: str, article: str):
    params = dict(
        model=model,
        max_tokens=16000,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": build_user_message(headline, source, article)}],
        output_config={
            "effort": effort,
            "format": {"type": "json_schema", "schema": OUTPUT_SCHEMA},
        },
    )
    if model in FALLBACK_MODELS:
        return client.beta.messages.create(**params, betas=[FALLBACK_BETA], fallbacks="default")
    return client.messages.create(**params)


def _friendly_error(error: Exception) -> SummarizerError:
    """Turns technical API errors into plain-language messages."""
    if isinstance(error, anthropic.EnforcedSpendLimitReachedError):
        return SummarizerError(
            "Your Anthropic account has reached its spending limit. "
            "You can raise the limit in the Anthropic Console.", 402)
    if isinstance(error, anthropic.AuthenticationError):
        return SummarizerError(
            "The AI service did not accept the API key. Check the key in your .env file.", 502)
    if isinstance(error, anthropic.PermissionDeniedError):
        return SummarizerError(
            "This API key is not allowed to use this model. Check your Anthropic Console settings.", 502)
    if isinstance(error, anthropic.NotFoundError):
        return SummarizerError(
            "The AI model name was not recognized. Check NEWSLENS_MODEL in your .env file.", 502)
    if isinstance(error, anthropic.RateLimitError):
        return SummarizerError(
            "Too many requests to the AI service right now. Please wait a minute and try again.", 429)
    if isinstance(error, anthropic.BadRequestError):
        text = (error.message or "").lower()
        if "credit" in text or "billing" in text:
            return SummarizerError(
                "Your Anthropic account is out of credit. Add credit in the Anthropic Console.", 402)
        return SummarizerError(f"The AI service rejected the request: {error.message}", 502)
    if isinstance(error, anthropic.APIStatusError):
        if error.status_code >= 500:
            return SummarizerError(
                "The AI service is temporarily unavailable. Please try again in a few minutes.", 503)
        return SummarizerError(f"The AI service returned an error: {error.message}", 502)
    if isinstance(error, anthropic.APITimeoutError):
        return SummarizerError("The AI service took too long to respond. Please try again.", 504)
    if isinstance(error, anthropic.APIConnectionError):
        return SummarizerError(
            "Could not reach the AI service. Check your internet connection.", 503)
    return SummarizerError("Something unexpected went wrong while contacting the AI service.", 500)


def summarize(headline: str, source: str, article: str, *, client,
              model: str = DEFAULT_MODEL, effort: str = DEFAULT_EFFORT) -> dict:
    """
    Sends the article to the AI and returns a dictionary the web page can show.
    Raises SummarizerError with a user-friendly message if anything fails.
    """
    problems = validate_input(headline, source, article)
    if problems:
        raise SummarizerError(" ".join(problems), 400)

    try:
        response = _call_model(client, model, effort, headline, source, article)
    except anthropic.APIError as error:
        raise _friendly_error(error) from error

    if response.stop_reason == "refusal":
        raise SummarizerError(
            "The AI declined to summarize this text. Nothing was summarized.", 422)
    if response.stop_reason == "max_tokens":
        raise SummarizerError(
            "The AI's answer was cut off before it finished. Try a shorter article.", 502)

    text = next((block.text for block in response.content if block.type == "text"), None)
    try:
        data = json.loads(text)
    except (TypeError, ValueError) as error:
        raise SummarizerError("The AI's answer was not in the expected format. Please try again.") from error

    key_points = check_key_points(article, data.get("key_points", []))

    usage = response.usage
    model_used = getattr(response, "model", model)
    return {
        "headline": headline,
        "source": source,
        "article": article,
        "article_language": data.get("article_language", "other"),
        "summary_en": data.get("summary_en", ""),
        "summary_es": data.get("summary_es", ""),
        "key_points": key_points,
        "ai_notes": data.get("ai_notes", []),
        "model_requested": model,
        "model_used": model_used,
        "input_tokens": usage.input_tokens,
        "output_tokens": usage.output_tokens,
        "estimated_cost_usd": estimate_cost_usd(model_used, usage.input_tokens, usage.output_tokens),
    }
