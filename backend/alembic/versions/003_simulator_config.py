"""Add simulator adjustment factors table

Revision ID: 003_simulator_config
Revises: 002_initial_schema
Create Date: 2025-06-20

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql
from sqlalchemy import inspect

# revision identifiers, used by Alembic.
revision = '003_simulator_config'
down_revision = '002_initial_schema'
branch_labels = None
depends_on = None


def upgrade() -> None:
    inspector = inspect(op.get_bind())

    # Create simulator_adjustment_factors table
    if 'simulator_adjustment_factors' not in inspector.get_table_names():
        op.create_table(
            'simulator_adjustment_factors',
            sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False, server_default=sa.text("gen_random_uuid()")),
            sa.Column('payload_factor_pct', sa.Numeric(5, 2), nullable=False, server_default='10.00'),
            sa.Column('elevation_kwh_per_m', sa.Numeric(8, 6), nullable=False, server_default='0.0027'),
            sa.Column('ac_load_factor_day', sa.Numeric(5, 3), nullable=False, server_default='1.100'),
            sa.Column('ac_load_factor_night', sa.Numeric(5, 3), nullable=False, server_default='1.050'),
            sa.Column('urban_factor', sa.Numeric(5, 3), nullable=False, server_default='1.050'),
            sa.Column('highway_factor', sa.Numeric(5, 3), nullable=False, server_default='1.000'),
            sa.Column('passenger_factor_pct', sa.Numeric(5, 3), nullable=False, server_default='0.500'),
            sa.Column('regen_recovery_factor', sa.Numeric(5, 3), nullable=False, server_default='0.650'),
            sa.Column('min_safe_soc_buffer_pct', sa.Numeric(5, 2), nullable=False, server_default='15.00'),
            sa.Column('ceb_demand_charge_lkr_per_kva', sa.Numeric(10, 2), nullable=True),
            sa.Column('panel_upgrade_cost_lkr_per_kva', sa.Numeric(12, 2), nullable=True),
            sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True, server_default=sa.text("now()")),
            sa.PrimaryKeyConstraint('id')
        )


def downgrade() -> None:
    # Drop simulator_adjustment_factors table
    if 'simulator_adjustment_factors' in inspect(op.get_bind()).get_table_names():
        op.drop_table('simulator_adjustment_factors')
