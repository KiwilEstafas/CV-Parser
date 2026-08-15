from fastapi import APIRouter, File, HTTPException, UploadFile, status

from app.schemas.cv import CVData, ParseResponse

router = APIRouter(tags=["parse"])

ALLOWED_CONTENT_TYPES = {"application/pdf"}


@router.post("/parse", response_model=ParseResponse, status_code=status.HTTP_202_ACCEPTED)
async def parse_cv(file: UploadFile = File(...)) -> ParseResponse:
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail="Only PDF files are supported in the MVP.")

    return ParseResponse(
        success=False,
        data=CVData(),
        warnings=["Parsing pipeline is scaffolded but not implemented yet."],
        error="Work in progress. The parsing pipeline is scaffolded but not implemented yet.",
    )
