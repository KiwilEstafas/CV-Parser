from app.services.cv_cleaner import clean_cv_text


def test_clean_cv_text_normalizes_whitespace_and_bullets() -> None:
    raw_text = "Maria\u00a0Hernandez Garcia\r\n\r\n\r\nSkills:\r\n\uf0b7  Python\t\tReact  "

    cleaned_text = clean_cv_text(raw_text)

    assert cleaned_text == "Maria Hernandez Garcia\n\nSkills:\n- Python React"


def test_clean_cv_text_returns_empty_string_for_blank_input() -> None:
    assert clean_cv_text("   \n\t  ") == ""
