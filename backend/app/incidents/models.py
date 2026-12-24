from datetime import datetime
from decimal import Decimal
from enum import Enum
from typing import TYPE_CHECKING

from sqlalchemy import (
    JSON,
    BigInteger,
    Boolean,
    CheckConstraint,
    Enum as SAEnum,
    Float,
    ForeignKey,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.core.model_utils import MYSQL_TABLE_ARGS, UTCDateTime, enum_values, utc_now

if TYPE_CHECKING:
    from app.auth.models import User
    from app.zones.models import Zone


class IncidentSource(str, Enum):
    WEB_SOS = "web_sos"
    OFFLINE_SYNC = "offline_sync"
    DEMO = "demo"


class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class Incident(Base):
    __tablename__ = "incidents"
    __table_args__ = (
        UniqueConstraint("reference_code", name="uq_incidents_reference_code"),
        CheckConstraint(
            "latitude >= -90 AND latitude <= 90",
            name="ck_incidents_latitude_range",
        ),
        CheckConstraint(
            "longitude >= -180 AND longitude <= 180",
            name="ck_incidents_longitude_range",
        ),
        CheckConstraint(
            "accuracy_meters IS NULL OR accuracy_meters >= 0",
            name="ck_incidents_accuracy_non_negative",
        ),
        MYSQL_TABLE_ARGS,
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    reference_code: Mapped[str] = mapped_column(String(32), nullable=False)
    reporter_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("users.id", name="fk_incidents_reporter_id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    category: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    latitude: Mapped[Decimal] = mapped_column(Numeric(9, 6), nullable=False)
    longitude: Mapped[Decimal] = mapped_column(Numeric(9, 6), nullable=False)
    accuracy_meters: Mapped[float | None] = mapped_column(Float, nullable=True)
    zone_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey("zones.id", name="fk_incidents_zone_id", ondelete="RESTRICT"),
        nullable=True,
        index=True,
    )
    source: Mapped[IncidentSource] = mapped_column(
        SAEnum(
            IncidentSource,
            name="incident_source",
            native_enum=False,
            create_constraint=True,
            length=32,
            validate_strings=True,
            values_callable=enum_values,
        ),
        nullable=False,
        default=IncidentSource.WEB_SOS,
        server_default=text("'web_sos'"),
    )
    status: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        default="Submitted",
        server_default=text("'Submitted'"),
        index=True,
    )
    duplicate_of_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey(
            "incidents.id",
            name="fk_incidents_duplicate_of_id",
            ondelete="SET NULL",
        ),
        nullable=True,
        index=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        UTCDateTime, nullable=False, default=utc_now
    )
    updated_at: Mapped[datetime] = mapped_column(
        UTCDateTime, nullable=False, default=utc_now, onupdate=utc_now
    )

    reporter: Mapped["User | None"] = relationship(
        back_populates="reported_incidents",
        foreign_keys=[reporter_id],
    )
    zone: Mapped["Zone | None"] = relationship(
        back_populates="incidents",
        foreign_keys=[zone_id],
    )
    duplicate_of: Mapped["Incident | None"] = relationship(
        "Incident",
        remote_side=[id],
        foreign_keys=[duplicate_of_id],
        back_populates="duplicates",
    )
    duplicates: Mapped[list["Incident"]] = relationship(
        "Incident",
        foreign_keys=[duplicate_of_id],
        back_populates="duplicate_of",
        passive_deletes=True,
    )
    updates: Mapped[list["IncidentUpdate"]] = relationship(
        back_populates="incident",
        foreign_keys="IncidentUpdate.incident_id",
        passive_deletes=True,
    )
    risk_assessments: Mapped[list["RiskAssessment"]] = relationship(
        back_populates="incident",
        foreign_keys="RiskAssessment.incident_id",
        passive_deletes=True,
    )


class IncidentUpdate(Base):
    __tablename__ = "incident_updates"
    __table_args__ = (MYSQL_TABLE_ARGS,)

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    incident_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "incidents.id",
            name="fk_incident_updates_incident_id",
            ondelete="RESTRICT",
        ),
        nullable=False,
        index=True,
    )
    actor_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey(
            "users.id",
            name="fk_incident_updates_actor_id",
            ondelete="SET NULL",
        ),
        nullable=True,
        index=True,
    )
    old_status: Mapped[str | None] = mapped_column(String(32), nullable=True)
    new_status: Mapped[str] = mapped_column(String(32), nullable=False)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        UTCDateTime, nullable=False, default=utc_now
    )

    incident: Mapped["Incident"] = relationship(
        back_populates="updates",
        foreign_keys=[incident_id],
    )
    actor: Mapped["User | None"] = relationship(
        back_populates="incident_updates",
        foreign_keys=[actor_id],
    )


class RiskAssessment(Base):
    __tablename__ = "risk_assessments"
    __table_args__ = (
        CheckConstraint(
            "score >= 0 AND score <= 100",
            name="ck_risk_assessments_score_range",
        ),
        CheckConstraint(
            "confidence >= 0 AND confidence <= 1",
            name="ck_risk_assessments_confidence_range",
        ),
        MYSQL_TABLE_ARGS,
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    incident_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "incidents.id",
            name="fk_risk_assessments_incident_id",
            ondelete="RESTRICT",
        ),
        nullable=False,
        index=True,
    )
    model_version: Mapped[str] = mapped_column(String(64), nullable=False)
    score: Mapped[float] = mapped_column(Float, nullable=False)
    level: Mapped[RiskLevel] = mapped_column(
        SAEnum(
            RiskLevel,
            name="risk_level",
            native_enum=False,
            create_constraint=True,
            length=16,
            validate_strings=True,
            values_callable=enum_values,
        ),
        nullable=False,
    )
    factors_json: Mapped[list[str]] = mapped_column(JSON, nullable=False)
    confidence: Mapped[float] = mapped_column(Float, nullable=False)
    data_gaps_json: Mapped[list[str]] = mapped_column(JSON, nullable=False)
    is_override: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default=text("0")
    )
    override_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    assessed_at: Mapped[datetime] = mapped_column(
        UTCDateTime, nullable=False, default=utc_now
    )

    incident: Mapped["Incident"] = relationship(
        back_populates="risk_assessments",
        foreign_keys=[incident_id],
    )
