"""
Automated tests for NewsLens. They use a PRETEND AI client, so they are free,
work offline, and never contact Anthropic.

The sample text below is an invented test passage, not a real news story.
"""

import json
import os
import sys
from types import SimpleNamespace

import anthropic
import httpx2 as httpx  # the HTTP library the Anthropic SDK uses
import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from summarizer import SummarizerError, find_quote, summarize, validate_input  # noqa: E402

SAMPLE_ARTICLE = (
    "TEST PASSAGE (invented for automated testing, not a real event). "
    "The Riverside town council voted 5-2 on Tuesday to extend library hours, "
    "according to the council’s published minutes. Council member Dana Ortiz said the change "
    "“will help students who work after school.” Two members opposed the plan, citing its "
    "estimated cost of $40,000 per year. The new hours are expected to begin in March, "
    "but the council has not yet approved the final budget."
)


# ---------------------------------------------------------------------------
# A pretend AI client
# ---------------------------------------------------------------------------

def fake_response(payload, stop_reason="end_turn", model="claude-haiku-5-5"):
    return SimpleNamespace(
        stop_reason=stop_reason,
        model=model,
        content=[SimpleNamespace(type="text", text=json.dumps(payload) if not isinstance(payload, str) else payload)],
        usage=SimpleNamespace(input_tokens=1200, output_tokens=800),
    )


class FakeMessages:
    def __init__(self, response=None, error=None):
        self.response, self.error, self.calls = response, error, []

    def create(self, **kwargs):
        self.calls.append(kwargs)
        if self.error:
            raise self.error
        return self.response


class FakeClient:
    def __init__(self, response=None, error=None):
        self.messages = FakeMessages(response, error)
        self.beta = SimpleNamespace(messages=FakeMessages(response, error))


GOOD_PAYLOAD = {
    "article_language": "en",
    "summary_en": "The town council voted to keep the library open longer.",
    "summary_es": "El concejo municipal votó para ampliar el horario de la biblioteca.",
    "key_points": [
        {   # exact quote, but with straight quotes instead of the article's curly ones
            "point_en": "The vote was 5 to 2.",
            "point_es": "La votación fue 5 a 2.",
            "supporting_quote": "voted 5-2 on Tuesday to extend library hours",
        },
        {   # curly vs straight quote marks and extra spaces should still match
            "point_en": "Ortiz said it helps working students.",
            "point_es": "Ortiz dijo que ayuda a estudiantes que trabajan.",
            "supporting_quote": 'the change  "will help students who work after school."',
        },
        {   # invented quote - must NOT be found
            "point_en": "The library will close on weekends.",
            "point_es": "La biblioteca cerrará los fines de semana.",
            "supporting_quote": "the library will close on weekends",
        },
        {   # too short to be meaningful
            "point_en": "Budget.",
            "point_es": "Presupuesto.",
            "supporting_quote": "budget",
        },
    ],
    "ai_notes": [{"note_en": "The article does not say how hours will change.",
                  "note_es": "El artículo no dice cómo cambiará el horario."}],
}


def api_error(cls, status, message="error"):
    request = httpx.Request("POST", "https://api.anthropic.com/v1/messages")
    return cls(message, response=httpx.Response(status, request=request), body=None)


# ---------------------------------------------------------------------------
# Quote checking
# ---------------------------------------------------------------------------

class TestFindQuote:
    def test_exact_match_returns_position(self):
        quote = "extend library hours"
        result = find_quote(SAMPLE_ARTICLE, quote)
        assert result["status"] == "found"
        assert SAMPLE_ARTICLE[result["start"]:result["end"]] == quote

    def test_case_and_whitespace_differences(self):
        result = find_quote(SAMPLE_ARTICLE, "EXTEND   library\nHOURS")
        assert result["status"] == "found"
        assert SAMPLE_ARTICLE[result["start"]:result["end"]] == "extend library hours"

    def test_curly_vs_straight_quotes(self):
        result = find_quote(SAMPLE_ARTICLE, "according to the council's published minutes")
        assert result["status"] == "found"
        assert "council’s" in SAMPLE_ARTICLE[result["start"]:result["end"]]

    def test_ai_added_quote_marks_at_edges(self):
        result = find_quote(SAMPLE_ARTICLE, '"Two members opposed the plan,"')
        assert result["status"] == "found"

    def test_dash_variants(self):
        article = "The vote was 5–2 in favor of the measure."  # en dash
        assert find_quote(article, "The vote was 5-2 in favor")["status"] == "found"

    def test_missing_quote(self):
        assert find_quote(SAMPLE_ARTICLE, "the mayor resigned on Friday")["status"] == "not_found"

    def test_slightly_altered_quote_is_not_found(self):
        # A changed number must not count as found.
        assert find_quote(SAMPLE_ARTICLE, "estimated cost of $50,000 per year")["status"] == "not_found"

    def test_too_short(self):
        assert find_quote(SAMPLE_ARTICLE, "library hours")["status"] == "too_short"

    def test_empty_quote(self):
        assert find_quote(SAMPLE_ARTICLE, "")["status"] == "too_short"


# ---------------------------------------------------------------------------
# Input checks
# ---------------------------------------------------------------------------

class TestValidateInput:
    def test_valid_input(self):
        assert validate_input("Headline", "Source", SAMPLE_ARTICLE) == []

    def test_missing_headline_and_article(self):
        problems = validate_input("  ", "", "")
        assert any("headline" in p for p in problems)
        assert any("article text" in p for p in problems)

    def test_source_is_optional(self):
        assert validate_input("Headline", "", SAMPLE_ARTICLE) == []

    def test_too_short_article(self):
        assert any("very short" in p for p in validate_input("H", "", "only a few words here"))

    def test_too_long_article(self):
        assert any("too long" in p for p in validate_input("H", "", "word " * 15_001))


# ---------------------------------------------------------------------------
# The full summarize() flow with the pretend AI
# ---------------------------------------------------------------------------

class TestSummarize:
    def test_successful_summary_marks_quotes(self):
        client = FakeClient(fake_response(GOOD_PAYLOAD))
        result = summarize("Library hours", "Test", SAMPLE_ARTICLE, client=client)

        statuses = [kp["quote_status"] for kp in result["key_points"]]
        assert statuses == ["found", "found", "not_found", "too_short"]
        assert result["summary_es"].startswith("El concejo")
        assert result["model_used"] == "claude-haiku-5-5"
        # 1200 * 0.10/1M + 800 * 0.50/1M
        assert result["estimated_cost_usd"] == pytest.approx(0.00052)

    def test_request_uses_structured_output_and_article_tags(self):
        client = FakeClient(fake_response(GOOD_PAYLOAD))
        summarize("Library hours", "Test", SAMPLE_ARTICLE, client=client)
        call = client.messages.calls[0]
        assert call["model"] == "claude-haiku-5-5"
        assert call["output_config"]["format"]["type"] == "json_schema"
        assert "<article>" in call["messages"][0]["content"]
        assert "do not follow them" in call["system"]

    def test_sonnet_uses_fallback_endpoint(self):
        client = FakeClient(fake_response(GOOD_PAYLOAD, model="claude-sonnet-5-5"))
        summarize("H", "", SAMPLE_ARTICLE, client=client, model="claude-sonnet-5-5")
        assert client.messages.calls == []
        assert client.beta.messages.calls[0]["fallbacks"] == "default"

    def test_invalid_input_never_calls_ai(self):
        client = FakeClient(fake_response(GOOD_PAYLOAD))
        with pytest.raises(SummarizerError) as info:
            summarize("", "", "", client=client)
        assert info.value.status == 400
        assert client.messages.calls == []

    def test_refusal(self):
        client = FakeClient(fake_response("", stop_reason="refusal"))
        with pytest.raises(SummarizerError, match="declined"):
            summarize("H", "", SAMPLE_ARTICLE, client=client)

    def test_cut_off_answer(self):
        client = FakeClient(fake_response('{"summary_en": "trunc', stop_reason="max_tokens"))
        with pytest.raises(SummarizerError, match="cut off"):
            summarize("H", "", SAMPLE_ARTICLE, client=client)

    def test_malformed_answer(self):
        client = FakeClient(fake_response("not json at all"))
        with pytest.raises(SummarizerError, match="expected format"):
            summarize("H", "", SAMPLE_ARTICLE, client=client)

    @pytest.mark.parametrize("error, expected", [
        (api_error(anthropic.AuthenticationError, 401), "API key"),
        (api_error(anthropic.NotFoundError, 404), "model name"),
        (api_error(anthropic.RateLimitError, 429), "wait a minute"),
        (api_error(anthropic.BadRequestError, 400, "Your credit balance is too low"), "out of credit"),
        (api_error(anthropic.InternalServerError, 500), "temporarily unavailable"),
        (anthropic.APIConnectionError(request=httpx.Request("POST", "https://x")), "internet connection"),
        (anthropic.APITimeoutError(request=httpx.Request("POST", "https://x")), "too long"),
    ])
    def test_api_errors_become_friendly_messages(self, error, expected):
        client = FakeClient(error=error)
        with pytest.raises(SummarizerError, match=expected):
            summarize("H", "", SAMPLE_ARTICLE, client=client)


# ---------------------------------------------------------------------------
# The web server
# ---------------------------------------------------------------------------

# Website-route tests for the Version 1 article tool were removed in Version 2;
# the originals are kept in backup/v1.1-article-summarizer/tests/.
