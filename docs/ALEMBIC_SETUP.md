# Alembic Database Migrations Setup

## What Was Done

Alembic has been properly initialized and configured for Volt Plan. Here's what's in place:

### Files Modified/Created

1. **`backend/alembic/env.py`** - ✅ Configured
   - Wired to `settings.DATABASE_URL` from app config
   - Loads `Base.metadata` from SQLAlchemy models
   - Supports both offline and online migration modes
   - Handles async database connections properly

2. **`backend/alembic/alembic.ini`** - ✅ Configured
   - Connection string points to container database

3. **`backend/alembic/versions/001_asgardio_auth.py`** - Existing migration
   - Initial auth setup (Asgardio OAuth)

4. **`backend/alembic/versions/002_initial_schema.py`** - ✅ New migration
   - Renames `s3_key` → `file_id` in `generated_reports` table
   - Aligns schema with recent Google Drive refactoring

5. **`backend/ALEMBIC_GUIDE.md`** - ✅ Created
   - Complete reference for migration commands and workflows

6. **`docker-compose.yml`** - ✅ Updated
   - Backend now runs `alembic upgrade head` before starting uvicorn
   - Ensures database schema is current on every deployment

7. **`Makefile`** - ✅ Updated
   - Added 4 new targets for migration management:
     - `make migrate` - Apply pending migrations
     - `make migrate-make MSG='description'` - Generate new migration
     - `make migrate-downgrade` - Undo last migration
     - `make migrate-status` - Show current migration state

### How It Works

```
Docker Container Start
    ↓
alembic upgrade head (applies pending migrations)
    ↓
uvicorn app.main:app (starts API server)
```

Local development:
```
make migrate          # Apply migrations to local DB
make migrate-make     # Create new migration from model changes
make migrate-status   # Check which migration is current
```

## Next Steps

1. **Restart backend to apply migrations:**
   ```bash
   docker compose restart backend
   # or
   docker compose down && docker compose up -d
   ```

2. **Verify migrations applied:**
   ```bash
   docker compose logs backend | grep -i alembic
   # or
   make migrate-status
   ```

3. **After changing a model**, generate a migration:
   ```bash
   # Make your changes to app/models/
   make migrate-make MSG="Add new_column to User"
   # Review the file in backend/alembic/versions/
   # Then apply:
   make migrate
   ```

## Common Issues

### Migration fails with "No such table"
- This is normal for fresh databases; migrations will create all tables
- Check backend logs: `docker compose logs backend`

### "alembic: command not found"
- Ensure Alembic is installed: `pip install -r requirements.txt`
- Check that backend container has rebuilt: `docker compose down && docker compose up -d --build`

### Can't generate migration from models
- Verify models inherit from `Base` in `app/db/base.py`
- Check imports in `app/models/__init__.py`
- Run from `backend/` directory: `cd backend && alembic revision --autogenerate -m "..."`

## Migration History

- **001_asgardio_auth** - Initial: Add Asgardio OAuth support
- **002_initial_schema** - Column rename: `s3_key` → `file_id` (Google Drive refactoring)

---

**Last Updated:** 2025-06-06  
**Status:** ✅ Ready for use
