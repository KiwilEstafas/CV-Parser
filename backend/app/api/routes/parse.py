from fastapi import APIRouter, File, HTTPException, UploadFile, status
from pymupdf import EmptyFileError, FileDataError, FileNotFoundError
from app.services.resume_parser import parse_resume_from_pdf_bytes
from app.schemas.cv import CVData, ParseResponse

router = APIRouter(tags=["parse"])

ALLOWED_CONTENT_TYPES = {
    "application/pdf",
    "application/x-pdf",
    "application/octet-stream",
}
MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # Maximum file size in bytes


@router.post(
    "/parse", response_model=ParseResponse, status_code=status.HTTP_202_ACCEPTED
)
async def parse_cv(file: UploadFile = File(...)) -> ParseResponse:
    if file.filename is None or file.filename == "":
        raise HTTPException(status_code=400, detail="No file uploaded")

    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    if file.size > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=400, detail="File size exceeds the maximum allowed size."
        )

    pdf_bytes = await file.read()

    if not pdf_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    if len(pdf_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=400,
            detail="The content of the uploaded file exceeds the maximum allowed size.",
        )

    try:
        parsed_data = parse_resume_from_pdf_bytes(pdf_bytes)
        cv_data = CVData.model_validate(parsed_data)
        return ParseResponse(
            success=True,
            data=cv_data,
            warnings=cv_data.warnings if cv_data.warnings else [],
            error=None,
        )

    except EmptyFileError:
        raise HTTPException(
            status_code=400, detail="The uploaded PDF is empty or invalid."
        )

    except FileDataError:
        raise HTTPException(
            status_code=400, detail="The uploaded PDF is corrupted or unreadable."
        )

    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error))

    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Failed to parse resume: {error}")
