import re


def clean_cv_text(cv_text: str) -> str:
    """Basic cleaner for extracted resume text."""
    if not cv_text or not cv_text.strip():
        return ""

    cleaned_text = (
        cv_text.replace("\r\n", "\n")
        .replace("\r", "\n")
        .replace("\u00a0", " ")
        .replace("\uf0b7", "- ")
    )

    cleaned_text = re.sub(r"[ \t]+", " ", cleaned_text)
    cleaned_text = re.sub(r"\n{3,}", "\n\n", cleaned_text)
    return cleaned_text.strip()
