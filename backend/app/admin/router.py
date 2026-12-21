from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, HTTPException, Depends, Request

from app.config import settings
from app.auth.sessions import session_manager
from app.admin.updates_store import (
    get_all_updates,
    get_update as store_get_update,
    create_update as store_create_update,
    update_update as store_update_update,
    delete_update as store_delete_update,
)

router = APIRouter(prefix="/api/admin", tags=["Admin"])

class UpdateSection(BaseModel):
    title: str
    content: str
    list: Optional[List[str]] = None

class UpdateCreate(BaseModel):
    id: str
    title: str
    description: str
    category: str
    illustration: str = "dashboard"
    tags: List[str]
    readTime: str = "2 Min. Lesezeit"
    detailHeadline: str
    detailIntro: str
    sections: List[UpdateSection]
    highlights: List[str]
    closingSentence: str
    author_name: str = "Astra Developer"
    author_role: str = "Developer"
    scheduledDate: Optional[str] = None
    date: Optional[str] = None
    isFeatured: bool = False

async def check_admin(request: Request):
    session_id = request.cookies.get("session_id")
    if not session_id:
        raise HTTPException(status_code=401, detail="Nicht angemeldet.")
    
    session = await session_manager.get_session(session_id)
    if not session:
        raise HTTPException(status_code=401, detail="Sitzung abgelaufen.")
    
    if session.user_id != settings.ADMIN_DISCORD_ID:
        raise HTTPException(status_code=403, detail="Keine Administrator-Rechte.")
    
    return session

def _update_from_model(update: UpdateCreate) -> dict:
    """Convert Pydantic model to dict for storage."""
    date_str = update.date if update.date else datetime.now().strftime("%d. %b %Y")
    sections = []
    for s in update.sections:
        section = {"title": s.title, "content": s.content}
        if s.list:
            section["list"] = s.list
        sections.append(section)

    return {
        "id": update.id,
        "title": update.title,
        "description": update.description,
        "category": update.category,
        "illustration": update.illustration,
        "date": date_str,
        "tags": update.tags,
        "readTime": update.readTime,
        "author": {
            "name": update.author_name,
            "role": update.author_role,
        },
        "detailHeadline": update.detailHeadline,
        "detailIntro": update.detailIntro,
        "sections": sections,
        "highlights": update.highlights,
        "closingSentence": update.closingSentence,
        "isFeatured": update.isFeatured,
        "scheduledDate": update.scheduledDate,
    }

@router.post("/updates")
async def create_update(update: UpdateCreate, session = Depends(check_admin)):
    data = _update_from_model(update)
    try:
        result = store_create_update(data)
        return {"success": True, "message": "Update erfolgreich erstellt.", "is_edit": False}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/updates/{update_id}")
async def update_existing_update(update_id: str, update: UpdateCreate, session = Depends(check_admin)):
    data = _update_from_model(update)
    try:
        result = store_update_update(update_id, data)
        return {"success": True, "message": "Update erfolgreich aktualisiert.", "is_edit": True}
    except ValueError as e:
        message = str(e)
        if "existiert bereits" in message:
            raise HTTPException(status_code=409, detail=message)
        raise HTTPException(status_code=404, detail=message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/updates/{update_id}")
async def delete_update(update_id: str, session = Depends(check_admin)):
    try:
        deleted = store_delete_update(update_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Update nicht gefunden.")
        return {"success": True, "message": "Update erfolgreich gelöscht."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/updates/{update_id}")
async def get_update(update_id: str, session = Depends(check_admin)):
    data = store_get_update(update_id)
    if not data:
        raise HTTPException(status_code=404, detail="Update nicht gefunden.")
    
    # Flatten author for admin form compatibility
    author = data.get("author", {})
    return {
        **data,
        "author_name": author.get("name", "Astra Developer"),
        "author_role": author.get("role", "Developer"),
    }

@router.get("/updates")
async def list_updates(session = Depends(check_admin)):
    updates = get_all_updates()
    return [
        {
            "id": u.get("id"),
            "title": u.get("title"),
            "date": u.get("date"),
            "isFeatured": u.get("isFeatured", False),
        }
        for u in updates
    ]
