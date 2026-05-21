"""add data protection tables

Revision ID: 007_add_data_protection_tables
Revises: 006_add_vehicle_category
Create Date: 2026-05-21 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '007_add_data_protection_tables'
down_revision = '006_add_vehicle_category'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        'data_processing_register',
        sa.Column('id', sa.UUID(as_uuid=True), primary_key=True),
        sa.Column('data_category', sa.String(length=200), nullable=False),
        sa.Column('legal_basis', sa.String(length=200), nullable=False),
        sa.Column('retention_days', sa.Integer(), nullable=True),
        sa.Column('processors', sa.String(length=1000), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()')),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()')),
    )

    op.create_table(
        'data_subject_requests',
        sa.Column('id', sa.UUID(as_uuid=True), primary_key=True),
        sa.Column('user_id', sa.UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('request_type', sa.String(length=20), nullable=False),
        sa.Column('status', sa.String(length=20), nullable=False, server_default='pending'),
        sa.Column('requested_at', sa.DateTime(timezone=True), server_default=sa.text('now()')),
        sa.Column('processed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('processed_by', sa.UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=True),
        sa.Column('notes', sa.String(length=2000), nullable=True),
    )


def downgrade():
    op.drop_table('data_subject_requests')
    op.drop_table('data_processing_register')
