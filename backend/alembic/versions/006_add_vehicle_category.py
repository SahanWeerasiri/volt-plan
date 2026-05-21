"""Add vehicle_category, drivetrain_type, fuel_consumption and electric_range to byd_vehicles

Revision ID: 006_add_vehicle_category
Revises: 005_matchmaker_config
Create Date: 2026-05-21

"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '006_add_vehicle_category'
down_revision = '005_matchmaker_config'
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table('byd_vehicles') as batch_op:
        batch_op.add_column(sa.Column('vehicle_category', sa.String(length=10), nullable=False, server_default='BEV'))
        batch_op.add_column(sa.Column('drivetrain_type', sa.String(length=50), nullable=True))
        batch_op.add_column(sa.Column('fuel_consumption_l_per_100km', sa.Numeric(8, 4), nullable=True))
        batch_op.add_column(sa.Column('electric_range_km', sa.Numeric(8, 2), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table('byd_vehicles') as batch_op:
        batch_op.drop_column('electric_range_km')
        batch_op.drop_column('fuel_consumption_l_per_100km')
        batch_op.drop_column('drivetrain_type')
        batch_op.drop_column('vehicle_category')
