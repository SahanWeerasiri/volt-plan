"""Add data export drive queue fields

Revision ID: 009_export_drive_queue
Revises: 008_sim_calib_meta
Create Date: 2026-05-22 00:00:00.000000

"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect


# revision identifiers, used by Alembic.
revision = "009_export_drive_queue"
down_revision = "008_sim_calib_meta"
branch_labels = None
depends_on = None


def upgrade():
    inspector = inspect(op.get_bind())
    if "data_subject_requests" not in inspector.get_table_names():
        return

    columns = {col["name"] for col in inspector.get_columns("data_subject_requests")}

    if "export_payload" not in columns:
        op.add_column("data_subject_requests", sa.Column("export_payload", sa.JSON(), nullable=True))
    if "drive_queue_status" not in columns:
        op.add_column(
            "data_subject_requests",
            sa.Column("drive_queue_status", sa.String(length=30), nullable=False, server_default="none"),
        )
    if "drive_file_name" not in columns:
        op.add_column("data_subject_requests", sa.Column("drive_file_name", sa.String(length=255), nullable=True))
    if "drive_file_id" not in columns:
        op.add_column("data_subject_requests", sa.Column("drive_file_id", sa.String(length=255), nullable=True))
    if "drive_download_url" not in columns:
        op.add_column("data_subject_requests", sa.Column("drive_download_url", sa.String(length=2048), nullable=True))
    if "drive_uploaded_at" not in columns:
        op.add_column("data_subject_requests", sa.Column("drive_uploaded_at", sa.DateTime(timezone=True), nullable=True))
    if "link_expires_at" not in columns:
        op.add_column("data_subject_requests", sa.Column("link_expires_at", sa.DateTime(timezone=True), nullable=True))
    if "downloaded_at" not in columns:
        op.add_column("data_subject_requests", sa.Column("downloaded_at", sa.DateTime(timezone=True), nullable=True))
    if "drive_deleted_at" not in columns:
        op.add_column("data_subject_requests", sa.Column("drive_deleted_at", sa.DateTime(timezone=True), nullable=True))
    if "cleanup_attempted" not in columns:
        op.add_column(
            "data_subject_requests",
            sa.Column("cleanup_attempted", sa.Boolean(), nullable=False, server_default=sa.false()),
        )


def downgrade():
    inspector = inspect(op.get_bind())
    if "data_subject_requests" not in inspector.get_table_names():
        return

    columns = {col["name"] for col in inspector.get_columns("data_subject_requests")}
    for column_name in [
        "cleanup_attempted",
        "drive_deleted_at",
        "downloaded_at",
        "link_expires_at",
        "drive_uploaded_at",
        "drive_download_url",
        "drive_file_id",
        "drive_file_name",
        "drive_queue_status",
        "export_payload",
    ]:
        if column_name in columns:
            op.drop_column("data_subject_requests", column_name)
