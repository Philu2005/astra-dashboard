import json
import os
import sys
import tempfile
import threading
from typing import Any, Dict, List


_default_path = (
    os.path.join(".", "data", "admin_users.json")
    if sys.platform == "win32"
    else "/var/lib/astra-dashboard/admin_users.json"
)
ADMIN_USERS_FILE = os.getenv("ADMIN_USERS_JSON_PATH", _default_path)

_lock = threading.Lock()


def _normalize_user_id(value: str) -> str:
    return str(value).strip()


def _normalize_permissions(value: Any) -> List[str]:
    if not isinstance(value, list):
        return []

    seen: set[str] = set()
    normalized: List[str] = []
    for entry in value:
        if not isinstance(entry, str):
            continue
        permission = entry.strip()
        if not permission or permission in seen:
            continue
        seen.add(permission)
        normalized.append(permission)
    return normalized


def _ensure_file() -> None:
    directory = os.path.dirname(ADMIN_USERS_FILE)
    if directory and not os.path.exists(directory):
        os.makedirs(directory, exist_ok=True)
    if not os.path.exists(ADMIN_USERS_FILE):
        _atomic_write([])


def _atomic_write(data: List[Dict[str, Any]]) -> None:
    directory = os.path.dirname(ADMIN_USERS_FILE) or "."
    if not os.path.exists(directory):
        os.makedirs(directory, exist_ok=True)

    fd, tmp_path = tempfile.mkstemp(dir=directory, suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        os.replace(tmp_path, ADMIN_USERS_FILE)
    except Exception:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass
        raise


def _read_all() -> List[Dict[str, Any]]:
    _ensure_file()
    with open(ADMIN_USERS_FILE, "r", encoding="utf-8") as f:
        raw = json.load(f)
    if not isinstance(raw, list):
        return []

    normalized_entries: List[Dict[str, Any]] = []
    seen: set[str] = set()

    for entry in raw:
        if isinstance(entry, str):
            user_id = _normalize_user_id(entry)
            permissions = ["updates_manage", "support_tickets"]
        elif isinstance(entry, dict):
            user_id = _normalize_user_id(entry.get("user_id", ""))
            permissions = _normalize_permissions(entry.get("permissions", []))
        else:
            continue

        if not user_id or user_id in seen:
            continue

        seen.add(user_id)
        normalized_entries.append({"user_id": user_id, "permissions": permissions})

    return normalized_entries


def get_admin_assignments() -> List[Dict[str, Any]]:
    with _lock:
        return _read_all()


def get_admin_user_ids() -> List[str]:
    return [entry["user_id"] for entry in get_admin_assignments()]


def get_permissions_for_user(user_id: str) -> List[str]:
    normalized = _normalize_user_id(user_id)
    if not normalized:
        return []

    with _lock:
        for entry in _read_all():
            if entry["user_id"] == normalized:
                return list(entry.get("permissions", []))
    return []


def add_admin_user_id(user_id: str) -> List[str]:
    upsert_admin_assignment(user_id, ["updates_manage", "support_tickets"])
    return get_admin_user_ids()


def upsert_admin_assignment(user_id: str, permissions: List[str]) -> List[Dict[str, Any]]:
    normalized = _normalize_user_id(user_id)
    if not normalized:
        raise ValueError("Ungültige User-ID.")

    normalized_permissions = _normalize_permissions(permissions)

    with _lock:
        assignments = _read_all()
        updated = False
        for entry in assignments:
            if entry["user_id"] == normalized:
                entry["permissions"] = normalized_permissions
                updated = True
                break

        if not updated:
            assignments.append({"user_id": normalized, "permissions": normalized_permissions})

        # Leere Rechte = kein aktiver Admin-Eintrag
        assignments = [entry for entry in assignments if entry.get("permissions")]
        _atomic_write(assignments)
        return assignments


def remove_admin_user_id(user_id: str) -> List[str]:
    normalized = _normalize_user_id(user_id)
    with _lock:
        assignments = _read_all()
        assignments = [entry for entry in assignments if entry["user_id"] != normalized]
        _atomic_write(assignments)
        return [entry["user_id"] for entry in assignments]
