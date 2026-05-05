import asyncio

from app.db.base import Base
from app.db.session import AsyncSessionLocal, async_engine
from app.seeds.seed_data import run_seed


async def main() -> None:
    async with async_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        await run_seed(session)


if __name__ == "__main__":
    asyncio.run(main())
