import os
import re
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, HTTPException, Depends, Request

from app.config import settings
from app.auth.sessions import session_manager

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

@router.post("/updates")
async def create_update(update: UpdateCreate, session = Depends(check_admin)):
    # Verzeichnisse definieren
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
    articles_dir = os.path.join(base_dir, "src", "data", "updates", "articles")
    index_file = os.path.join(base_dir, "src", "data", "updates", "index.ts")

    if not os.path.exists(articles_dir):
        raise HTTPException(status_code=500, detail=f"Articles directory not found at {articles_dir}")

    file_name = f"{update.id}.ts"
    file_path = os.path.join(articles_dir, file_name)

    # Datum formatieren
    date_str = datetime.now().strftime("%d. %b %Y") # e.g. "21. Dez 2026"

    # CamelCase für Variablenname
    var_name = "".join(word.capitalize() for word in update.id.split("-")) + "Article"

    # Inhalt generieren
    content = f"""import {{ UpdateEntry }} from '../types';

export const {var_name}: UpdateEntry = {{
  id: '{update.id}',
  title: '{update.title}',
  description: '{update.description}',
  category: '{update.category}' as any,
  illustration: '{update.illustration}',
  date: '{date_str}',
  tags: {update.tags},
  readTime: '{update.readTime}',
  author: {{
    name: '{update.author_name}',
    role: '{update.author_role}'
  }},
  detailHeadline: '{update.detailHeadline}',
  detailIntro: '{update.detailIntro}',
  sections: {update.sections},
  highlights: {update.highlights},
  closingSentence: '{update.closingSentence}'
}};
"""
    # Einfaches Replacing für Python-Typen zu TS (List -> Array)
    content = content.replace("None", "undefined")

    try:
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(content)
        
        # In index.ts registrieren
        with open(index_file, "r", encoding="utf-8") as f:
            index_content = f.read()
        
        import_line = f"import {{ {var_name} }} from './articles/{update.id}';"
        
        if import_line not in index_content:
            lines = index_content.splitlines()
            last_import_idx = -1
            for i, line in enumerate(lines):
                if line.startswith("import"):
                    last_import_idx = i
            
            lines.insert(last_import_idx + 1, import_line)
            
            # In updatesContent Array einfügen
            new_index_content = "\n".join(lines)
            match = re.search(r"export const updatesContent: UpdateEntry\[\] = \[(.*?)\];", new_index_content, re.DOTALL)
            if match:
                list_content = match.group(1)
                new_list_content = f"\n  {var_name},{list_content}"
                new_index_content = new_index_content.replace(list_content, new_list_content)
            
            with open(index_file, "w", encoding="utf-8") as f:
                f.write(new_index_content)

        return {"success": True, "message": "Update erfolgreich erstellt und registriert."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/updates/{update_id}")
async def delete_update(update_id: str, session = Depends(check_admin)):
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
    articles_dir = os.path.join(base_dir, "src", "data", "updates", "articles")
    index_file = os.path.join(base_dir, "src", "data", "updates", "index.ts")

    file_name = f"{update_id}.ts"
    file_path = os.path.join(articles_dir, file_name)

    # CamelCase für Variablenname
    var_name = "".join(word.capitalize() for word in update_id.split("-")) + "Article"

    try:
        # Datei löschen
        if os.path.exists(file_path):
            os.remove(file_path)
        
        # Aus index.ts entfernen
        if os.path.exists(index_file):
            with open(index_file, "r", encoding="utf-8") as f:
                index_content = f.read()
            
            # Import entfernen
            import_pattern = fr"import\s+{{\s*{var_name}\s*}}\s+from\s+'\./articles/{update_id}';\s*\n?"
            index_content = re.sub(import_pattern, "", index_content)
            
            # Aus Array entfernen
            array_pattern = fr"\s*{var_name}\s*,"
            index_content = re.sub(array_pattern, "", index_content)
            
            # Falls es das letzte Element war (ohne Komma am Ende in manchen Formatierungen)
            array_pattern_last = fr"\s*{var_name}\s*(?=\])"
            index_content = re.sub(array_pattern_last, "", index_content)

            with open(index_file, "w", encoding="utf-8") as f:
                f.write(index_content)

        return {"success": True, "message": "Update erfolgreich gelöscht."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/updates")
async def list_updates(session = Depends(check_admin)):
    # Da wir keine DB haben, lesen wir die index.ts oder scannen den Ordner.
    # Da die Daten in TS-Files liegen, ist das Parsen schwer ohne JS-Engine.
    # Aber wir können zumindest die IDs aus den Dateinamen im Ordner holen.
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
    articles_dir = os.path.join(base_dir, "src", "data", "updates", "articles")
    
    updates = []
    if os.path.exists(articles_dir):
        for file in os.listdir(articles_dir):
            if file.endswith(".ts"):
                update_id = file[:-3]
                # Wir versuchen den Titel rudimentär zu extrahieren
                try:
                    with open(os.path.join(articles_dir, file), "r", encoding="utf-8") as f:
                        content = f.read()
                        title_match = re.search(r"title:\s*'(.*?)'", content)
                        title = title_match.group(1) if title_match else update_id
                        date_match = re.search(r"date:\s*'(.*?)'", content)
                        date = date_match.group(1) if date_match else ""
                        updates.append({"id": update_id, "title": title, "date": date})
                except:
                    updates.append({"id": update_id, "title": update_id, "date": ""})
    
    return updates
