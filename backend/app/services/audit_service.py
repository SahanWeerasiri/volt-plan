from __future__ import annotations

from typing import Any

from fastapi import Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit_log import AuditLog


async def log(
	db: AsyncSession,
	user_id: str | None,
	action: str,
	entity_type: str | None = None,
	entity_id: str | None = None,
	metadata: dict[str, Any] | None = None,
	request: Request | None = None,
) -> None:
	ip_address = None
	user_agent = None
	if request and request.client:
		ip_address = request.client.host
		user_agent = request.headers.get("user-agent")

	log_entry = AuditLog(
		user_id=user_id,
		action=action,
		entity_type=entity_type,
		entity_id=entity_id,
		ip_address=ip_address,
		user_agent=user_agent,
		metadata=metadata or {},
	)
	db.add(log_entry)
