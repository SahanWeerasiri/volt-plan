from __future__ import annotations

from io import BytesIO
from typing import Optional

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseUpload

from app.core.config import settings


def _get_drive_credentials() -> Credentials:
	if not settings.GOOGLE_OAUTH_REFRESH_TOKEN:
		raise RuntimeError("GOOGLE_OAUTH_REFRESH_TOKEN is not configured")
	creds = Credentials(
		token=None,
		refresh_token=settings.GOOGLE_OAUTH_REFRESH_TOKEN,
		token_uri="https://oauth2.googleapis.com/token",
		client_id=settings.GOOGLE_OAUTH_CLIENT_ID,
		client_secret=settings.GOOGLE_OAUTH_CLIENT_SECRET,
		scopes=["https://www.googleapis.com/auth/drive.file"],
	)
	creds.refresh(Request())
	return creds


def _get_drive_service():
	creds = _get_drive_credentials()
	return build("drive", "v3", credentials=creds)


def upload_pdf(key: str, pdf_bytes: bytes) -> str:
	service = _get_drive_service()
	file_metadata: dict = {
		"name": key,
		"mimeType": "application/pdf",
	}
	if settings.GOOGLE_DRIVE_FOLDER_ID:
		file_metadata["parents"] = [settings.GOOGLE_DRIVE_FOLDER_ID]

	media = MediaIoBaseUpload(BytesIO(pdf_bytes), mimetype="application/pdf", resumable=False)
	created = (
		service.files()
		.create(body=file_metadata, media_body=media, fields="id, webViewLink, webContentLink")
		.execute()
	)
	file_id = created["id"]
	_ensure_public_download(service, file_id)
	return file_id


def get_presigned_url(key: str, expires: int = 3600) -> str:
	service = _get_drive_service()
	_ensure_public_download(service, key)
	file_info = service.files().get(fileId=key, fields="webContentLink").execute()
	return file_info.get("webContentLink") or _fallback_download_link(key)


def _ensure_public_download(service, file_id: str) -> None:
	permissions = service.permissions().list(fileId=file_id, fields="permissions(id,type,role)").execute()
	if any(p.get("type") == "anyone" and p.get("role") == "reader" for p in permissions.get("permissions", [])):
		return
	service.permissions().create(
		fileId=file_id,
		body={"type": "anyone", "role": "reader"},
		fields="id",
	).execute()


def _fallback_download_link(file_id: str) -> str:
	return f"https://drive.google.com/uc?export=download&id={file_id}"
