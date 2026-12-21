"""
Persistent JSON-based storage for updates.
File location: configurable via UPDATES_JSON_PATH env var,
defaults to /var/lib/astra-dashboard/updates.json (Linux)
or ./data/updates.json (Windows/dev fallback).
"""

import json
import os
import sys
import tempfile
import threading
from typing import List, Optional, Dict, Any
from datetime import datetime

# Determine storage path
_default_path = (
    os.path.join(".", "data", "updates.json")
    if sys.platform == "win32"
    else "/var/lib/astra-dashboard/updates.json"
)
UPDATES_FILE = os.getenv("UPDATES_JSON_PATH", _default_path)

_lock = threading.Lock()


def _ensure_file() -> None:
    """Create the JSON file and parent directories if they don't exist."""
    directory = os.path.dirname(UPDATES_FILE)
    if directory and not os.path.exists(directory):
        os.makedirs(directory, exist_ok=True)
    if not os.path.exists(UPDATES_FILE):
        _atomic_write([])


def _atomic_write(data: List[Dict[str, Any]]) -> None:
    """Write data atomically: write to temp file, then replace."""
    directory = os.path.dirname(UPDATES_FILE) or "."
    if not os.path.exists(directory):
        os.makedirs(directory, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(dir=directory, suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        # On Windows, os.replace works atomically
        os.replace(tmp_path, UPDATES_FILE)
    except Exception:
        # Clean up temp file on error
        try:
            os.unlink(tmp_path)
        except OSError:
            pass
        raise


def _read_all() -> List[Dict[str, Any]]:
    """Read all updates from the JSON file."""
    _ensure_file()
    with open(UPDATES_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def get_all_updates() -> List[Dict[str, Any]]:
    """Return all updates."""
    with _lock:
        return _read_all()


def get_update(update_id: str) -> Optional[Dict[str, Any]]:
    """Return a single update by ID, or None."""
    with _lock:
        updates = _read_all()
        for u in updates:
            if u.get("id") == update_id:
                return u
        return None


def create_update(data: Dict[str, Any]) -> Dict[str, Any]:
    """Create a new update. Raises ValueError if ID already exists."""
    with _lock:
        updates = _read_all()
        for u in updates:
            if u.get("id") == data.get("id"):
                raise ValueError(f"Update mit ID '{data['id']}' existiert bereits.")

        # If this update is featured, un-feature all others
        if data.get("isFeatured"):
            for u in updates:
                u["isFeatured"] = False

        # Set date if not provided
        if not data.get("date"):
            data["date"] = datetime.now().strftime("%d. %b %Y")

        # Insert featured at beginning, others at end
        if data.get("isFeatured"):
            updates.insert(0, data)
        else:
            updates.append(data)

        _atomic_write(updates)
        return data


def update_update(update_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    """Update an existing update. Raises ValueError if not found."""
    with _lock:
        updates = _read_all()
        idx = None
        for i, u in enumerate(updates):
            if u.get("id") == update_id:
                idx = i
                break

        if idx is None:
            raise ValueError(f"Update mit ID '{update_id}' nicht gefunden.")

        new_id = data.get("id", update_id)
        if new_id != update_id:
            for i, u in enumerate(updates):
                if i != idx and u.get("id") == new_id:
                    raise ValueError(f"Update mit ID '{new_id}' existiert bereits.")

        # If this update is featured, un-feature all others
        if data.get("isFeatured"):
            for u in updates:
                u["isFeatured"] = False

        # Set date if not provided
        if not data.get("date"):
            data["date"] = datetime.now().strftime("%d. %b %Y")

        data["id"] = new_id
        updates[idx] = data

        # Move featured to front
        if data.get("isFeatured"):
            updates.pop(idx)
            updates.insert(0, data)

        _atomic_write(updates)
        return data


def delete_update(update_id: str) -> bool:
    """Delete an update by ID. Returns True if deleted, False if not found."""
    with _lock:
        updates = _read_all()
        new_updates = [u for u in updates if u.get("id") != update_id]
        if len(new_updates) == len(updates):
            return False
        _atomic_write(new_updates)
        return True


def import_updates(data: List[Dict[str, Any]]) -> int:
    """
    Import updates idempotently. Only adds updates whose IDs don't exist yet.
    Returns the number of newly added updates.
    """
    with _lock:
        updates = _read_all()
        existing_ids = {u.get("id") for u in updates}
        added = 0
        for entry in data:
            if entry.get("id") not in existing_ids:
                updates.append(entry)
                existing_ids.add(entry.get("id"))
                added += 1

        if added > 0:
            # Ensure featured update is first
            featured_idx = None
            for i, u in enumerate(updates):
                if u.get("isFeatured"):
                    featured_idx = i
                    break
            if featured_idx is not None and featured_idx != 0:
                featured = updates.pop(featured_idx)
                updates.insert(0, featured)

            _atomic_write(updates)
        return added
