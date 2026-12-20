import pandas as pd, re, json, ftfy, sys

RESIDUAL = re.compile(r"^(?:\s*(?:AEPS|Any\s*Other|KYC\s+updation|Fake\s+Insurance|OLX|Shaadi|Facebook(?=\s*victim)|"
                      r"Facebook Investment Fraud\s*:|Vishing/Smishing\s*\(Phone\)\.?|Vishing\s*:|Loan\s+Apps-*|fake\s+customer|"
                      r"Part\s+Time\s+Job|[\u2013\u2014\-]+)\s*)+", re.I)
SUBS = [
    (r"\S+@\S+\.\w+", "[email]"),
    (r"https?://\S+|www\.\S+", "[link]"),
    (r"\b[\w.\-]+@(okicici|ybl|okaxis|oksbi|okhdfcbank|paytm|upi|ibl|axl|apl|ptyes|ptsbi|ptaxis|pthdfc)\b", "[UPI ID]"),
    (r"\bP\d{7}\b", "[ID]"),
    (r"\b\d{4}[\s-]?X{4,8}[\s-]?\d{4}\b|\b\d{4}\s\d{4}\s\d{4}\s\d{4}\b", "[card number]"),
    (r"\+?\d[\d\s-]{7,}\d", lambda m: "[number]" if len(re.sub(r"\D", "", m.group())) >= 9 else m.group()),
    (r"(?i)\b(a/?c|account|acc)\s*(no\.?|number)?\s*[:.-]?\s*[X\d]{4,}", "[account]"),
]


def residual_strip(t):
    t = ftfy.fix_text(t)
    return RESIDUAL.sub("", t).lstrip(" .:-()[],")


EXTRA = json.load(open("extra_redactions.json")) if __import__("os").path.exists("extra_redactions.json") else []


def redact(t, names=()):
    for a, b in EXTRA:
        t = re.sub(a, b, t)
    for a, b in SUBS:
        t = re.sub(a, b, t)
    for n in sorted(names, key=len, reverse=True):
        t = re.sub(r"\b" + re.escape(n) + r"\b", "[name]", t, flags=re.I)
    return re.sub(r"\s{2,}", " ", t).strip()


if __name__ == "__main__":
    s = pd.read_pickle(sys.argv[1])
    s["text"] = s.text.map(residual_strip)
    names = [l.strip() for l in open("names_to_redact.txt", encoding="utf-8") if l.strip() and not l.startswith("#")] if __import__("os").path.exists("names_to_redact.txt") else []
    s["text"] = s.text.map(lambda t: redact(t, names))
    s.to_pickle(sys.argv[2])
    print(len(s), "cleaned;", (s.text.str.split().str.len() < 15).sum(), "now under 15 words")
