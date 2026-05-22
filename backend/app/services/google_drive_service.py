from __future__ import annotations

import io
import json
import logging
import time
from functools import lru_cache

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaInMemoryUpload, MediaIoBaseUpload

from app.core.config import settings

logger = logging.getLogger(__name__)

GOOGLE_API_SCOPES = [
    "https://www.googleapis.com/auth/drive",
    "https://www.googleapis.com/auth/script.projects",
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/script.deployments.readonly",
    "https://www.googleapis.com/auth/drive.scripts",
    "https://www.googleapis.com/auth/spreadsheets",
]


def _token_json() -> str:
    token_json = settings.GOOGLE_API_TOKEN.strip()
    if not token_json:
        raise RuntimeError(
            "Google Drive is not configured. Set GOOGLE_API_TOKEN in backend/.env using the JSON output from setup."
        )
    return token_json


@lru_cache(maxsize=1)
def _base_credentials() -> Credentials:
    creds = Credentials.from_authorized_user_info(json.loads(_token_json()), GOOGLE_API_SCOPES)
    if creds and creds.expired and creds.refresh_token:
        logger.info("Refreshing expired Google credentials.")
        creds.refresh(Request())
    if not creds or not creds.valid:
        raise RuntimeError(
            "Google credentials invalid or expired with no refresh token. Re-run setup and update GOOGLE_API_TOKEN in .env."
        )
    return creds


def authenticate_google_api(scope: str = "drive"):
    """
    Returns an authenticated Google service instance.
    scope: 'drive' or 'script'
    """
    creds = _base_credentials()
    if scope == "script":
        service = build("script", "v1", credentials=creds)
    else:
        service = build("drive", "v3", credentials=creds)
    logger.info("Google API service (%s) created successfully.", scope)
    return service


def get_folder(service, parent_folder_id: str, folder_name: str):
    query = (
        f"'{parent_folder_id}' in parents and name='{folder_name}' "
        f"and mimeType='application/vnd.google-apps.folder' and trashed=false"
    )
    results = service.files().list(q=query, spaces="drive", fields="files(id, name)").execute()
    folders = results.get("files", [])
    if folders:
        logger.info("Folder '%s' found with ID: %s", folder_name, folders[0]["id"])
        return folders[0]["id"]
    return None


def create_or_get_folder(service, parent_folder_id: str, folder_name: str) -> str:
    existing = get_folder(service, parent_folder_id, folder_name)
    if existing:
        return existing

    folder_metadata = {
        "name": folder_name,
        "mimeType": "application/vnd.google-apps.folder",
        "parents": [parent_folder_id],
    }
    folder = service.files().create(body=folder_metadata, fields="id").execute()
    logger.info("Folder '%s' created with ID: %s", folder_name, folder["id"])
    return folder["id"]


def rename_folder(service, folder_id: str, new_name: str) -> dict:
    updated = service.files().update(fileId=folder_id, body={"name": new_name}, fields="id, name").execute()
    logger.info("Folder renamed to '%s' (ID: %s)", new_name, updated["id"])
    return updated


def create_file_in_folder(service, folder_id: str, file_name: str, mime_type: str, file_content) -> str:
    file_metadata = {
        "name": file_name,
        "parents": [folder_id],
        "mimeType": mime_type,
    }

    if isinstance(file_content, bytes):
        media = MediaIoBaseUpload(io.BytesIO(file_content), mimetype=mime_type)
    else:
        media = MediaInMemoryUpload(file_content.encode(), mimetype=mime_type, resumable=False)

    created = service.files().create(body=file_metadata, media_body=media, fields="id").execute()
    logger.info("File '%s' created in folder %s (ID: %s)", file_name, folder_id, created["id"])
    return created["id"]


def run_google_app_script(service, function_name: str, script_id: str, params: list, max_retries: int = 3, initial_delay: int = 5):
    attempt = 0
    delay = initial_delay

    while attempt < max_retries:
        try:
            request_body = {"function": function_name, "parameters": params}
            logger.info("Running Apps Script '%s' (attempt %d)...", function_name, attempt + 1)
            response = service.scripts().run(body=request_body, scriptId=script_id).execute()

            if "error" in response:
                error_msg = response["error"]["details"][0]["errorMessage"]
                logger.error("Apps Script error: %s", error_msg)
                attempt += 1
                time.sleep(delay)
                delay *= 2
                continue

            logger.info("Apps Script '%s' executed successfully.", function_name)
            return response

        except TimeoutError:
            attempt += 1
            logger.warning("Timeout on attempt %d. Retrying in %ds...", attempt, delay)
            time.sleep(delay)
            delay *= 2

        except Exception as exc:
            attempt += 1
            if attempt >= max_retries:
                raise RuntimeError(
                    f"Apps Script '{function_name}' failed after {attempt} attempts: {exc}"
                ) from exc
            logger.warning("Apps Script error: %s. Retrying...", exc)
            time.sleep(delay)
            delay *= 2

    raise RuntimeError(f"Apps Script '{function_name}' failed after {max_retries} attempts.")


def has_google_drive_credentials() -> bool:
    return bool(settings.GOOGLE_API_TOKEN.strip())


def upload_pdf(file_name: str, pdf_bytes: bytes) -> str:
    service = authenticate_google_api("drive")
    file_metadata = {"name": file_name, "mimeType": "application/pdf"}
    if settings.GOOGLE_DRIVE_FOLDER_ID:
        file_metadata["parents"] = [settings.GOOGLE_DRIVE_FOLDER_ID]

    media = MediaIoBaseUpload(io.BytesIO(pdf_bytes), mimetype="application/pdf", resumable=False)
    created = service.files().create(body=file_metadata, media_body=media, fields="id, webViewLink, webContentLink").execute()
    file_id = created.get("id")
    if not file_id:
        raise RuntimeError("Google Drive did not return a file id on upload")
    _ensure_public_download(service, file_id)
    return file_id


def upload_json(file_name: str, payload: dict) -> tuple[str, str]:
    service = authenticate_google_api("drive")
    file_metadata = {"name": file_name, "mimeType": "application/json"}
    if settings.GOOGLE_DRIVE_FOLDER_ID:
        file_metadata["parents"] = [settings.GOOGLE_DRIVE_FOLDER_ID]

    content = json.dumps(payload, ensure_ascii=False, indent=2).encode("utf-8")
    media = MediaIoBaseUpload(io.BytesIO(content), mimetype="application/json", resumable=False)
    created = service.files().create(body=file_metadata, media_body=media, fields="id").execute()
    file_id = created.get("id")
    if not file_id:
        raise RuntimeError("Google Drive did not return a file id on JSON upload")

    _ensure_public_download(service, file_id)
    return file_id, get_file_download_url(file_id)


def get_file_download_url(file_id: str) -> str:
    service = authenticate_google_api("drive")
    _ensure_public_download(service, file_id)
    file_info = service.files().get(fileId=file_id, fields="webContentLink, webViewLink").execute()
    return file_info.get("webContentLink") or file_info.get("webViewLink") or _fallback_download_link(file_id)


def _ensure_public_download(service, file_id: str) -> None:
    permissions = service.permissions().list(fileId=file_id, fields="permissions(id,type,role)").execute()
    if any(p.get("type") == "anyone" and p.get("role") == "reader" for p in permissions.get("permissions", [])):
        return
    service.permissions().create(fileId=file_id, body={"type": "anyone", "role": "reader"}, fields="id").execute()


def _fallback_download_link(file_id: str) -> str:
    return f"https://drive.google.com/uc?export=download&id={file_id}"


def delete_file(file_id: str) -> None:
    service = authenticate_google_api("drive")
    service.files().delete(fileId=file_id).execute()
