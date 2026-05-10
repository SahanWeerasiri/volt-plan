"""Initial schema with s3_key renamed to file_id

Revision ID: 002_initial_schema
Revises: 001_asgardio_auth
Create Date: 2025-06-06

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '002_initial_schema'
down_revision = '001_asgardio_auth'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Rename s3_key to file_id in generated_reports table
    op.alter_column(
        'generated_reports',
        's3_key',
        new_column_name='file_id',
        existing_type=sa.String(255),
        existing_nullable=True,
    )


def downgrade() -> None:
    # Rename file_id back to s3_key
    op.alter_column(
        'generated_reports',
        'file_id',
        new_column_name='s3_key',
        existing_type=sa.String(255),
        existing_nullable=True,
    )
