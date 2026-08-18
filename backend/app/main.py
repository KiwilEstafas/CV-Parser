import asyncio
import os
import sys
from pathlib import Path

from app.api.routes.export_pdf import router as export_pdf_router
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.routes.parse import router as parse_router

if sys.platform.startswith("win"):
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())

PROJECT_ROOT = Path(__file__).resolve().parents[2]
FRONTEND_DIST_DIR = PROJECT_ROOT / "frontend" / "dist"


class SPAStaticFiles(StaticFiles):
    async def get_response(self, path: str, scope):  # type: ignore[override]
        try:
            return await super().get_response(path, scope)
        except StarletteHTTPException as error:
            if error.status_code != 404:
                raise
            if Path(path).suffix:
                raise

        return await super().get_response("index.html", scope)


def get_cors_origins() -> list[str]:
    configured_origins = os.getenv("CORS_ORIGINS")
    if configured_origins:
        return [
            origin.strip()
            for origin in configured_origins.split(",")
            if origin.strip()
        ]

    return [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]


def create_app(frontend_dist_dir: Path | None = None) -> FastAPI:
    app = FastAPI(
        title="CV Parser API",
        version="0.1.0",
        description="Backend API for uploading CVs and returning structured profile data.",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=get_cors_origins(),
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(parse_router, prefix="/api")
    app.include_router(export_pdf_router, prefix="/api")

    @app.get("/healthz", include_in_schema=False)
    def healthcheck() -> dict[str, str]:
        return {"status": "ok"}

    dist_dir = frontend_dist_dir or FRONTEND_DIST_DIR
    if dist_dir.exists():
        app.mount("/", SPAStaticFiles(directory=dist_dir, html=True), name="frontend")

    return app


app = create_app()
