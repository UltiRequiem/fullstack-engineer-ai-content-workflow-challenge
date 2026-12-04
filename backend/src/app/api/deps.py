from typing import Annotated

from fastapi import Depends, Request

from app.services.generation import GenerationRunner


def get_runner(request: Request) -> GenerationRunner:
    runner: GenerationRunner = request.app.state.runner
    return runner


Runner = Annotated[GenerationRunner, Depends(get_runner)]
