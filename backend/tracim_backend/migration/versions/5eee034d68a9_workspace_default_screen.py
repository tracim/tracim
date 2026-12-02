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
    enum = sa.Enum("AGENDA", "CONTENTS", "DASHBOARD", "GALLERY", "NEWS", name="workspace_screens")
    enum.create(op.get_bind(), checkfirst=False)
    with op.batch_alter_table("workspaces") as batch_op:
        batch_op.add_column(
            sa.Column(
                "default_screen",
                enum,
                server_default="DASHBOARD",
                nullable=False,
            ),
        )


def downgrade():
    with op.batch_alter_table("workspaces") as batch_op:
        batch_op.drop_column("default_screen")
    sa.Enum(name="workspace_screens").drop(op.get_bind(), checkfirst=False)
