"""add matchmaker_adjustment_factors table

Revision ID: 005
Revises: 004
Create Date: 2026-05-19 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = "005"
down_revision = "004"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "matchmaker_adjustment_factors",
        sa.Column("id", sa.String(36), nullable=False),
        sa.Column("min_match_score", sa.DECIMAL(precision=5, scale=2), nullable=False, server_default="70.00"),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id"),
    )


def downgrade() -> None:
    op.drop_table("matchmaker_adjustment_factors")
