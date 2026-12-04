import uuid

from fastapi import APIRouter

from app.api import schemas
from app.db import Session
from app.services import content

router = APIRouter(prefix="/content", tags=["content"])


@router.get("/{piece_id}")
async def get_content(piece_id: uuid.UUID, session: Session) -> schemas.ContentDetail:
    return await content.get_detail(session, piece_id)


@router.put("/{piece_id}/text")
async def edit_text(
    piece_id: uuid.UUID, data: schemas.EditIn, session: Session
) -> schemas.ContentDetail:
    await content.edit_text(session, piece_id, data)
    return await content.get_detail(session, piece_id)


@router.post("/{piece_id}/transitions")
async def transition(
    piece_id: uuid.UUID, data: schemas.TransitionIn, session: Session
) -> schemas.ContentDetail:
    await content.transition(session, piece_id, data)
    return await content.get_detail(session, piece_id)
