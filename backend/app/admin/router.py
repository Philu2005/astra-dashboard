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
    date_str = update.date if update.date else datetime.now().strftime("%d. %b %Y") # e.g. "21. Dez 2026"

    # CamelCase für Variablenname
    var_name = "".join(word.capitalize() for word in update.id.split("-")) + "Article"

    # Prüfen, ob Update bereits existiert
    is_edit = os.path.exists(file_path)

    # Inhalt generieren
    scheduled_line = f"  scheduledDate: '{update.scheduledDate}'," if update.scheduledDate else ""
    featured_line = f"  isFeatured: {'true' if update.isFeatured else 'false'},"
    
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
  closingSentence: '{update.closingSentence}',
{scheduled_line}
{featured_line}
}};
// Generated at: {datetime.now().isoformat()}
"""
    # Einfaches Replacing für Python-Typen zu TS (List -> Array)
    content = content.replace("None", "undefined")

    # Alle anderen Updates: isFeatured auf false setzen, wenn das neue Update featured ist
    if update.isFeatured:
        for f in os.listdir(articles_dir):
            if f.endswith(".ts") and f != file_name:
                p = os.path.join(articles_dir, f)
                try:
                    with open(p, "r", encoding="utf-8") as old_file:
                        old_content = old_file.read()
                    
                    if "isFeatured: true" in old_content:
                        new_old_content = old_content.replace("isFeatured: true", "isFeatured: false")
                        # Zeitstempel aktualisieren für HMR auf dieser Datei
                        new_old_content = re.sub(r"// Generated at:.*", f"// Generated at: {datetime.now().isoformat()}", new_old_content)
                        with open(p, "w", encoding="utf-8") as old_file:
                            old_file.write(new_old_content)
                except PermissionError:
                    # Auf dem Server könnten Berechtigungen fehlen. Wir loggen das und machen weiter,
                    # damit zumindest das neue Update erstellt werden kann.
                    print(f"Warning: Could not update isFeatured status in {p} due to PermissionError.")
                    continue
                except Exception as e:
                    print(f"Warning: Could not process {p}: {str(e)}")
                    continue

    try:
        # Datei schreiben
        try:
            with open(file_path, "w", encoding="utf-8") as f:
                f.write(content)
        except PermissionError:
            raise HTTPException(
                status_code=500, 
                detail=f"Permission denied: Could not write to {file_path}. Please check server file permissions (chown/chmod)."
            )
        
        # In index.ts registrieren
        try:
            with open(index_file, "r", encoding="utf-8") as f:
                index_content = f.read()
        except PermissionError:
            raise HTTPException(
                status_code=500, 
                detail=f"Permission denied: Could not read {index_file}."
            )
        
        import_line = f"import {{ {var_name} }} from './articles/{update.id}';"
        new_index_content = index_content
        
        # 1. Sicherstellen, dass der Import existiert
        if import_line not in new_index_content:
            lines = new_index_content.splitlines()
            last_import_idx = -1
            for i, line in enumerate(lines):
                if line.startswith("import"):
                    last_import_idx = i
            lines.insert(last_import_idx + 1, import_line)
            new_index_content = "\n".join(lines)
        
        # 2. Array-Inhalt manipulieren
        match = re.search(r"export const updatesContent: UpdateEntry\[\] = \[(.*?)\];", new_index_content, re.DOTALL)
        if match:
            list_content = match.group(1)
            # Bereinigen: Alle existierenden Vorkommen von var_name entfernen
            items = [item.strip() for item in list_content.split(",") if item.strip()]
            if var_name in items:
                items.remove(var_name)
            
            # Wenn Featured, an den Anfang, sonst (falls neu) ans Ende oder wo es war?
            # Der User will, dass das Featured-Update GANZ OBEN angezeigt wird.
            if update.isFeatured:
                items.insert(0, var_name)
            else:
                # Wenn es nicht featured ist, aber vorher in der Liste war, fügen wir es an seiner alten Position wieder ein?
                # Einfachheitshalber: Wenn nicht featured und nicht in der Liste, ans Ende. 
                # Aber wir wollen die Reihenfolge der anderen nicht zerstören.
                # Wenn es ein Edit war, behalten wir es in der Liste (schon erledigt durch items.remove + wieder einfügen)
                # Da wir es oben entfernt haben, müssen wir es wieder einfügen.
                # Wenn es vorher nicht drin war, packen wir es nach den Featured-Einträgen oder einfach ans Ende?
                # Die Seite zeigt das erste Element groß an.
                items.append(var_name)
            
            new_list_content = "\n  " + ",\n  ".join(items) + ",\n"
            new_index_content = new_index_content.replace(list_content, new_list_content)
        
        # Zeitstempel-Kommentar für HMR Trigger
        if "// Last updated:" in new_index_content:
            new_index_content = re.sub(r"// Last updated:.*", f"// Last updated: {datetime.now().isoformat()}", new_index_content)
        else:
            new_index_content += f"\n// Last updated: {datetime.now().isoformat()}\n"

        try:
            with open(index_file, "w", encoding="utf-8") as f:
                f.write(new_index_content)
        except PermissionError:
            raise HTTPException(
                status_code=500,
                detail=f"Permission denied: Could not write to {index_file}."
            )

        return {
            "success": True, 
            "message": "Update erfolgreich aktualisiert." if is_edit else "Update erfolgreich erstellt und registriert.",
            "is_edit": is_edit
        }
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
            try:
                os.remove(file_path)
            except PermissionError:
                raise HTTPException(status_code=500, detail=f"Permission denied: Could not delete {file_path}")
        
        # Aus index.ts entfernen
        if os.path.exists(index_file):
            try:
                with open(index_file, "r", encoding="utf-8") as f:
                    index_content = f.read()
            except PermissionError:
                raise HTTPException(status_code=500, detail=f"Permission denied: Could not read {index_file}")
            
            # Import entfernen
            import_pattern = fr"import\s+{{\s*{var_name}\s*}}\s+from\s+'\./articles/{update_id}';\s*\n?"
            index_content = re.sub(import_pattern, "", index_content)
            
            # Aus Array entfernen
            array_pattern = fr"\s*{var_name}\s*,"
            index_content = re.sub(array_pattern, "", index_content)
            
            # Falls es das letzte Element war (ohne Komma am Ende in manchen Formatierungen)
            array_pattern_last = fr"\s*{var_name}\s*(?=\])"
            index_content = re.sub(array_pattern_last, "", index_content)

            try:
                with open(index_file, "w", encoding="utf-8") as f:
                    f.write(index_content)
            except PermissionError:
                raise HTTPException(status_code=500, detail=f"Permission denied: Could not write to {index_file}")

        return {"success": True, "message": "Update erfolgreich gelöscht."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/updates/{update_id}")
async def get_update(update_id: str, session = Depends(check_admin)):
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
    articles_dir = os.path.join(base_dir, "src", "data", "updates", "articles")
    file_path = os.path.join(articles_dir, f"{update_id}.ts")
    
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Update nicht gefunden.")
    
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()
        
        # Helper zum Extrahieren von Feldern (sehr rudimentär für TS-Files)
        def extract(pattern, text):
            m = re.search(pattern, text, re.DOTALL)
            return m.group(1) if m else None

        def extract_list(field, text):
            # Findet [ ... ] nach dem Feldnamen
            pattern = fr"{field}:\s*\[(.*?)\]"
            m = re.search(pattern, text, re.DOTALL)
            if not m: return []
            items_str = m.group(1)
            # Findet alle 'item' oder "item"
            items = re.findall(r"['\"](.*?)['\"]", items_str)
            return items

        # Sections parsen ist am komplexesten
        sections = []
        sections_match = re.search(r"sections:\s*\[(.*?)\]\s*,\s*\n\s*highlights", content, re.DOTALL)
        if sections_match:
            sections_blob = sections_match.group(1)
            # Findet einzelne Objekte { ... }
            section_objects = re.findall(r"\{.*?\}", sections_blob, re.DOTALL)
            for obj in section_objects:
                s_title = extract(r"title:\s*['\"](.*?)['\"]", obj)
                s_content = extract(r"content:\s*['\"](.*?)['\"]", obj)
                s_list = extract_list("list", obj)
                if s_title or s_content:
                    sections.append({
                        "title": s_title or "",
                        "content": s_content or "",
                        "list": s_list
                    })

        data = {
            "id": update_id,
            "title": extract(r"title:\s*['\"](.*?)['\"]", content),
            "description": extract(r"description:\s*['\"](.*?)['\"]", content),
            "category": extract(r"category:\s*['\"](.*?)['\"]", content),
            "illustration": extract(r"illustration:\s*['\"](.*?)['\"]", content) or "dashboard",
            "tags": extract_list("tags", content),
            "readTime": extract(r"readTime:\s*['\"](.*?)['\"]", content) or "2 Min. Lesezeit",
            "detailHeadline": extract(r"detailHeadline:\s*['\"](.*?)['\"]", content),
            "detailIntro": extract(r"detailIntro:\s*['\"](.*?)['\"]", content),
            "sections": sections,
            "highlights": extract_list("highlights", content),
            "closingSentence": extract(r"closingSentence:\s*['\"](.*?)['\"]", content),
            "author_name": extract(r"name:\s*['\"](.*?)['\"]", content) or "Astra Developer",
            "author_role": extract(r"role:\s*['\"](.*?)['\"]", content) or "Developer",
            "scheduledDate": extract(r"scheduledDate:\s*['\"](.*?)['\"]", content),
            "date": extract(r"date:\s*['\"](.*?)['\"]", content),
            "isFeatured": "isFeatured: true" in content
        }
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Fehler beim Lesen der Datei: {str(e)}")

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
                        is_featured = "isFeatured: true" in content
                        updates.append({
                            "id": update_id, 
                            "title": title, 
                            "date": date, 
                            "isFeatured": is_featured
                        })
                except:
                    updates.append({"id": update_id, "title": update_id, "date": "", "isFeatured": False})
    
    return updates
