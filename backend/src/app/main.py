from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.ai.registry import ProviderRegistry, build_registry
from app.api import campaigns, content, health, providers
from app.api.errors import register_error_handlers
from app.config import get_settings
from app.db import get_engine
from app.services.generation import GenerationRunner


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    runner: GenerationRunner = app.state.runner
    await runner.recover()
    yield
    await runner.shutdown()
    await get_engine().dispose()


def create_app(registry: ProviderRegistry | None = None) -> FastAPI:
    app = FastAPI(
        title="ACME Content Workflow API",
        docs_url="/api/docs",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )
    app.state.runner = GenerationRunner(registry or build_registry(get_settings()))
    register_error_handlers(app)
    for router in (health.router, campaigns.router, content.router, providers.router):
        app.include_router(router, prefix="/api")
    return app


app = create_app()
