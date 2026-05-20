from __future__ import annotations

import asyncio

from sqlalchemy import text

from app.db.session import async_engine


async def clear_database() -> None:
	async with async_engine.begin() as conn:
		result = await conn.execute(
			text(
				"""
				SELECT string_agg(format('%I.%I', schemaname, tablename), ', ')
				FROM pg_tables
				WHERE schemaname = 'public'
				  AND tablename <> 'alembic_version'
				"""
			)
		)
		tables = result.scalar_one_or_none()

		if not tables:
			print("No tables found to clear.")
			return

		await conn.execute(text(f"TRUNCATE TABLE {tables} RESTART IDENTITY CASCADE"))
		print("Database tables cleared successfully.")


def main() -> int:
	asyncio.run(clear_database())
	return 0


if __name__ == "__main__":
	raise SystemExit(main())