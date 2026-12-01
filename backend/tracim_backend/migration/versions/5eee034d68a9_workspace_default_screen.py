"""Workspace.default_screen

Revision ID: 5eee034d68a9
Revises: 527a180de9dc
Create Date: 2026-12-01 10:25:02.278354

"""

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = "5eee034d68a9"
down_revision = "527a180de9dc"


def upgrade():
    op.add_column(
        "workspaces",
        sa.Column(
            "default_screen",
            sa.Enum("AGENDA", "CONTENTS", "DASHBOARD", "GALLERY", "NEWS", name="workspacescreens"),
            server_default="DASHBOARD",
            nullable=False,
        ),
    )


def downgrade():
    op.drop_column("workspaces", "default_screen")
