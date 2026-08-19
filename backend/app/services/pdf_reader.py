import pymupdf

from pathlib import Path

def extract_text_from_pdf(pdf_path: str | Path) -> str:
    pdf_file = Path(pdf_path)

    if not pdf_file.exists():
        raise FileNotFoundError(f"PDF file not found: {pdf_file}")

    text_chunks: list[str] = []
    with pymupdf.open(pdf_file) as document:
        for page in document:
            text_chunks.append(page.get_text("text"))

    return "\n".join(text_chunks).strip()


def extract_text_from_pdf_bytes(pdf_bytes: bytes) -> str:
    if not pdf_bytes:
        raise ValueError("The provided PDF bytes are empty or None.")

    text_chunks: list[str] = []
    with pymupdf.open(stream=pdf_bytes, filetype="pdf") as document:
        for page in document:
            text_chunks.append(page.get_text("text"))

    return "\n".join(text_chunks).strip()
