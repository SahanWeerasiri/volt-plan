"""Add simulator calibration metadata

Revision ID: 008_add_simulator_calibration_metadata
Revises: 007_add_data_protection_tables
Create Date: 2026-05-22 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect


# revision identifiers, used by Alembic.
revision = '008_add_simulator_calibration_metadata'
down_revision = '007_add_data_protection_tables'
branch_labels = None
depends_on = None


def upgrade():
    inspector = inspect(op.get_bind())
    if 'simulator_adjustment_factors' in inspector.get_table_names():
        columns = {col['name'] for col in inspector.get_columns('simulator_adjustment_factors')}
        if 'calibration_version' not in columns:
            op.add_column('simulator_adjustment_factors', sa.Column('calibration_version', sa.Numeric(10, 0), nullable=True))
        if 'calibration_sample_trips' not in columns:
            op.add_column('simulator_adjustment_factors', sa.Column('calibration_sample_trips', sa.Numeric(10, 0), nullable=True))
        if 'calibration_max_error_pct' not in columns:
            op.add_column('simulator_adjustment_factors', sa.Column('calibration_max_error_pct', sa.Numeric(5, 2), nullable=True))
        if 'calibration_validated_at' not in columns:
            op.add_column('simulator_adjustment_factors', sa.Column('calibration_validated_at', sa.DateTime(timezone=True), nullable=True))
        if 'calibration_notes' not in columns:
            op.add_column('simulator_adjustment_factors', sa.Column('calibration_notes', sa.String(length=2000), nullable=True))


def downgrade():
    inspector = inspect(op.get_bind())
    if 'simulator_adjustment_factors' in inspector.get_table_names():
        columns = {col['name'] for col in inspector.get_columns('simulator_adjustment_factors')}
        for column_name in ['calibration_notes', 'calibration_validated_at', 'calibration_max_error_pct', 'calibration_sample_trips', 'calibration_version']:
            if column_name in columns:
                op.drop_column('simulator_adjustment_factors', column_name)