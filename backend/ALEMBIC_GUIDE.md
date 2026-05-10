"""
Alembic Migration Guide

This document explains how to manage database migrations for Volt Plan.

## Quick Commands

### Generate a new migration from model changes
```bash
cd backend
alembic revision --autogenerate -m "Description of changes"
```

### Apply all pending migrations
```bash
cd backend
alembic upgrade head
```

### Check current migration status
```bash
cd backend
alembic current
```

### Downgrade to previous migration
```bash
cd backend
alembic downgrade -1
```

## Common Workflows

### 1. After modifying a SQLAlchemy model

1. Make your changes to models in `app/models/`
2. Generate migration:
   ```bash
   alembic revision --autogenerate -m "Add new_field to User model"
   ```
3. Review the generated file in `alembic/versions/`
4. Apply migration:
   ```bash
   alembic upgrade head
   ```

### 2. Creating a manual migration

```bash
alembic revision -m "Custom migration description"
# Then edit the generated file in alembic/versions/
```

### 3. Running migrations in Docker

```bash
docker compose exec backend alembic upgrade head
```

## Migration Files

- `alembic/env.py` - Alembic environment configuration (wired to app settings)
- `alembic/alembic.ini` - Alembic initialization file
- `alembic/versions/` - Directory containing all migration scripts
  - `001_asgardio_auth.py` - Initial Asgardio auth setup
  - `002_initial_schema.py` - Schema normalization (s3_key → file_id)

## Troubleshooting

### Migration fails to apply
- Check if the migration is already applied: `alembic current`
- Verify database connectivity: ensure PostgreSQL is running
- Review migration file for syntax errors

### Models not detected in autogenerate
- Ensure model imports are correct in `app/models/__init__.py`
- Verify `Base` in `app/db/base.py` has all models imported
- Check that models inherit from `Base`

### Cannot downgrade
- Some migrations may not have a proper `downgrade()` function
- You may need to manually roll back in PostgreSQL

## Development Workflow

1. **Local changes**: Modify models and run `alembic revision --autogenerate`
2. **Review**: Check generated migration file for correctness
3. **Test locally**: Run `alembic upgrade head` to test
4. **Commit**: Check in migration file to version control
5. **Production**: Run migrations via Docker before deploying new code
