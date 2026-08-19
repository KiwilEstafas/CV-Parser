import json
import re
import time

from app.services.cv_cleaner import clean_cv_text
from app.services.llm_client import DEFAULT_MODEL, get_llm_client
from app.services.pdf_reader import extract_text_from_pdf_bytes

SYSTEM_PROMPT = """
Extract structured data from resumes.
Return only valid JSON using this exact shape:
{
  "name": string | null,
  "personal_info": {
    "full_name": string | null,
    "first_name": string | null,
    "last_name": string | null
  },
  "summary": string | null,
  "contact": {
    "email": string | null,
    "phone": string | null,
    "location": string | null,
    "linkedin": string | null,
    "website": string | null
  },
  "experience": [
    {
      "company": string | null,
      "role": string | null,
      "start_date": string | null,
      "end_date": string | null,
      "highlights": [string]
    }
  ],
  "education": [
    {
      "institution": string | null,
      "degree": string | null,
      "start_date": string | null,
      "end_date": string | null
    }
  ],
  "skills": [string],
  "warnings": [string]
}
""".strip()


def _parse_response_text(response_text: str) -> dict:
    response_text = response_text.strip()
    response_text = re.sub(r"^```json\s*", "", response_text)
    response_text = re.sub(r"\s*```$", "", response_text)
    return json.loads(response_text)


def parse_resume_text(cv_text: str, model: str = DEFAULT_MODEL) -> dict:
    print("Cleaning extracted text...")
    cleaned_text = clean_cv_text(cv_text)
    if not cleaned_text.strip():
        raise ValueError(
            "It was not possible to extract any text from the provided PDF. Please ensure the PDF is not empty and contains readable text."
        )
    client = get_llm_client()

    print(f"Calling LLM with model: {model}")
    llm_start = time.time()
    response = client.chat.completions.create(
        model=model,
        temperature=0,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": f"Parse this resume:\n\n{cleaned_text}",
            },
        ],
    )
    print(f"LLM response received in {time.time() - llm_start:.2f}s")

    response_text = response.choices[0].message.content or "{}"
    print("Parsing JSON response...")
    return _parse_response_text(response_text)


def parse_resume_from_pdf_bytes(
    pdf_bytes: bytes,
    model: str = DEFAULT_MODEL,
) -> dict:
    raw_text = extract_text_from_pdf_bytes(pdf_bytes)
    return parse_resume_text(raw_text, model=model)
