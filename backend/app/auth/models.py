from datetime import datetime
from enum import Enum
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, Boolean, Enum as SAEnum, String, UniqueConstraint, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.core.model_utils import MYSQL_TABLE_ARGS, UTCDateTime, enum_values, utc_now

if TYPE_CHECKING:
    from app.audit.models import AuditLog
    from app.incidents.models import Incident, IncidentUpdate
    from app.zones.models import Zone


class UserRole(str, Enum):
    CITIZEN = "citizen"
    OPERATOR = "operator"
    RESCUE_TEAM = "rescue_team"
    SUPERVISOR = "supervisor"


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        UniqueConstraint("email", name="uq_users_email"),
        MYSQL_TABLE_ARGS,
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str | None] = mapped_column(String(32), nullable=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(
        SAEnum(
            UserRole,
            name="user_role",
            native_enum=False,
            create_constraint=True,
            length=32,
            validate_strings=True,
            values_callable=enum_values,
        ),
        nullable=False,
        default=UserRole.CITIZEN,
        server_default=text("'citizen'"),
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=text("1")
    )
    created_at: Mapped[datetime] = mapped_column(
        UTCDateTime, nullable=False, default=utc_now
    )

    supervised_zones: Mapped[list["Zone"]] = relationship(
        back_populates="supervisor",
        foreign_keys="Zone.supervisor_id",
        passive_deletes=True,
    )
    reported_incidents: Mapped[list["Incident"]] = relationship(
        back_populates="reporter",
        foreign_keys="Incident.reporter_id",
        passive_deletes=True,
    )
    incident_updates: Mapped[list["IncidentUpdate"]] = relationship(
        back_populates="actor",
        foreign_keys="IncidentUpdate.actor_id",
        passive_deletes=True,
    )
    audit_logs: Mapped[list["AuditLog"]] = relationship(
        back_populates="actor",
        foreign_keys="AuditLog.actor_id",
        passive_deletes=True,
    )
