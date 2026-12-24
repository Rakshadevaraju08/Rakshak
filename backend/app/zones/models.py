from typing import TYPE_CHECKING, Any

from sqlalchemy import JSON, BigInteger, Boolean, ForeignKey, String, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.core.model_utils import MYSQL_TABLE_ARGS

if TYPE_CHECKING:
    from app.auth.models import User
    from app.incidents.models import Incident


class Region(Base):
    __tablename__ = "regions"
    __table_args__ = (MYSQL_TABLE_ARGS,)

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    boundary_geojson: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=text("1")
    )

    zones: Mapped[list["Zone"]] = relationship(
        back_populates="region",
        foreign_keys="Zone.region_id",
        passive_deletes=True,
    )


class Zone(Base):
    __tablename__ = "zones"
    __table_args__ = (MYSQL_TABLE_ARGS,)

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    region_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("regions.id", name="fk_zones_region_id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    boundary_geojson: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    supervisor_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("users.id", name="fk_zones_supervisor_id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=text("1")
    )

    region: Mapped["Region"] = relationship(
        back_populates="zones",
        foreign_keys=[region_id],
    )
    supervisor: Mapped["User"] = relationship(
        back_populates="supervised_zones",
        foreign_keys=[supervisor_id],
    )
    incidents: Mapped[list["Incident"]] = relationship(
        back_populates="zone",
        foreign_keys="Incident.zone_id",
        passive_deletes=True,
    )
