from fastapi import APIRouter, HTTPException, Response, status
from app.schemas.cv import ExportPdfRequest
from app.services.pdf_exporter import PdfExportError, generate_resume_pdf

router = APIRouter(tags=["export"])


@router.post("/export-pdf", status_code=status.HTTP_200_OK)
async def export_pdf(payload: ExportPdfRequest) -> Response:
    try:
        pdf_bytes = await generate_resume_pdf(payload.data)
    except PdfExportError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error

    file_name = sanitize_file_name(payload.file_name)

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{file_name}.pdf"',
        },
    )


def sanitize_file_name(file_name: str | None) -> str:
    candidate = (file_name or "perfil-cv").strip().lower()
    sanitized = "".join(
        character if character.isalnum() else "-" for character in candidate
    )
    collapsed = "-".join(segment for segment in sanitized.split("-") if segment)
    return collapsed or "perfil-cv"
