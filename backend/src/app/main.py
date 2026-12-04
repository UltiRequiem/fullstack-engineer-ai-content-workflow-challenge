from fastapi import FastAPI

from app.api import campaigns, content, health
from app.api.errors import register_error_handlers


def create_app() -> FastAPI:
    app = FastAPI(
        title="ACME Content Workflow API",
        docs_url="/api/docs",
        openapi_url="/api/openapi.json",
    )
    register_error_handlers(app)
    for router in (health.router, campaigns.router, content.router):
        app.include_router(router, prefix="/api")
    return app


app = create_app()
