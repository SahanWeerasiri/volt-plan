"""Add asgardio_user_id and remove password_hash from users table

Revision ID: 001_asgardio_auth
Revises: 
Create Date: 2026-05-06

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '001_asgardio_auth'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Add asgardio_user_id column
    op.add_column(
        'users',
        sa.Column('asgardio_user_id', sa.String(255), nullable=True)
    )
    
    # Add unique constraint and index
    op.create_unique_constraint('uq_users_asgardio_user_id', 'users', ['asgardio_user_id'])
    op.create_index('ix_users_asgardio_user_id', 'users', ['asgardio_user_id'])
    
    # Add last_login column
    op.add_column(
        'users',
        sa.Column('last_login', sa.DateTime(timezone=True), nullable=True)
    )
    
    # Remove password_hash column (only if it exists - for fresh migrations it won't)
    try:
        op.drop_column('users', 'password_hash')
    except:
        pass
    
    # Update is_verified default to true
    op.alter_column(
        'users',
        'is_verified',
        existing_type=sa.Boolean(),
        server_default='true'
    )


def downgrade() -> None:
    # Restore password_hash column
    op.add_column(
        'users',
        sa.Column('password_hash', sa.String(255), nullable=False, server_default='')
    )
    
    # Restore is_verified default to false
    op.alter_column(
        'users',
        'is_verified',
        existing_type=sa.Boolean(),
        server_default='false'
    )
    
    # Remove last_login column
    op.drop_column('users', 'last_login')
    
    # Remove asgardio_user_id
    op.drop_constraint('uq_users_asgardio_user_id', 'users', type_='unique')
    op.drop_index('ix_users_asgardio_user_id')
    op.drop_column('users', 'asgardio_user_id')
