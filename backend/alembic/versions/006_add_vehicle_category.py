"""Add vehicle_category, drivetrain_type, fuel_consumption and electric_range to byd_vehicles

Revision ID: 006_add_vehicle_category
Revises: 005
Create Date: 2026-05-21

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect

# revision identifiers, used by Alembic.
revision = '006_add_vehicle_category'
down_revision = '005'
branch_labels = None
depends_on = None


def upgrade() -> None:
    inspector = inspect(op.get_bind())
    if 'byd_vehicles' in inspector.get_table_names():
        existing_columns = {column['name'] for column in inspector.get_columns('byd_vehicles')}
        columns_to_add = []
        if 'vehicle_category' not in existing_columns:
            columns_to_add.append(sa.Column('vehicle_category', sa.String(length=10), nullable=False, server_default='BEV'))
        if 'drivetrain_type' not in existing_columns:
            columns_to_add.append(sa.Column('drivetrain_type', sa.String(length=50), nullable=True))
        if 'fuel_consumption_l_per_100km' not in existing_columns:
            columns_to_add.append(sa.Column('fuel_consumption_l_per_100km', sa.Numeric(8, 4), nullable=True))
        if 'electric_range_km' not in existing_columns:
            columns_to_add.append(sa.Column('electric_range_km', sa.Numeric(8, 2), nullable=True))

        if columns_to_add:
            with op.batch_alter_table('byd_vehicles') as batch_op:
                for column in columns_to_add:
                    batch_op.add_column(column)


def downgrade() -> None:
    inspector = inspect(op.get_bind())
    if 'byd_vehicles' in inspector.get_table_names():
        existing_columns = {column['name'] for column in inspector.get_columns('byd_vehicles')}
        columns_to_drop = [
            column_name
            for column_name in ['electric_range_km', 'fuel_consumption_l_per_100km', 'drivetrain_type', 'vehicle_category']
            if column_name in existing_columns
        ]

        if columns_to_drop:
            with op.batch_alter_table('byd_vehicles') as batch_op:
                for column_name in columns_to_drop:
                    batch_op.drop_column(column_name)
