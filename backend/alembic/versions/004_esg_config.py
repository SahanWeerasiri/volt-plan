"""Add esg_adjustment_factors table and remove solar_discount_factor

Revision ID: 004_esg_config
Revises: 003_simulator_config
Create Date: 2026-05-19 10:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = "004_esg_config"
down_revision = "003_simulator_config"
branch_labels = None
depends_on = None


def upgrade() -> None:
	# Create esg_adjustment_factors table
	op.create_table(
		"esg_adjustment_factors",
		sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
		sa.Column("trees_equivalent_co2_kg", sa.Numeric(8, 2), nullable=False, server_default="21.00"),
		sa.Column("km_not_driven_co2_kg", sa.Numeric(8, 4), nullable=False, server_default="0.21"),
		sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
		sa.PrimaryKeyConstraint("id"),
	)

	# Drop solar_discount_factor from reference_data_config
	op.drop_column("reference_data_config", "solar_discount_factor")


def downgrade() -> None:
	# Add solar_discount_factor back to reference_data_config
	op.add_column(
		"reference_data_config",
		sa.Column("solar_discount_factor", sa.Numeric(5, 4), nullable=True, server_default="0"),
	)

	# Drop esg_adjustment_factors table
	op.drop_table("esg_adjustment_factors")
