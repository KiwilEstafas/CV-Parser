import asyncio
import sys

from app.api.routes.export_pdf import router as export_pdf_router
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.parse import router as parse_router

if sys.platform.startswith("win"):
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())


def create_app() -> FastAPI:
    app = FastAPI(
        title="CV Parser API",
        version="0.1.0",
        description="Backend API for uploading CVs and returning structured profile data.",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(parse_router, prefix="/api")
    app.include_router(export_pdf_router, prefix="/api")

    return app


app = create_app()
