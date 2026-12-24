from datetime import datetime, timedelta, timezone, tzinfo

import pytest
from sqlalchemy import JSON, Boolean, UniqueConstraint
from sqlalchemy.dialects import mysql
from sqlalchemy.orm import configure_mappers
from sqlalchemy.schema import CreateTable

from app.core.database import Base
from app.core.model_utils import UTCDateTime
from app.core.models import (
    AuditLog,
    Incident,
    IncidentSource,
    IncidentUpdate,
    Region,
    RiskAssessment,
    RiskLevel,
    User,
    UserRole,
    Zone,
)

EXPECTED_TABLES = {
    "users",
    "regions",
    "zones",
    "incidents",
    "incident_updates",
    "risk_assessments",
    "audit_logs",
}

EXPECTED_COLUMNS = {
    "users": {
        "id",
        "name",
        "email",
        "phone",
        "password_hash",
        "role",
        "is_active",
        "created_at",
    },
    "regions": {
        "id",
        "name",
        "boundary_geojson",
        "is_active",
    },
    "zones": {
        "id",
        "region_id",
        "name",
        "boundary_geojson",
        "supervisor_id",
        "is_active",
    },
    "incidents": {
        "id",
        "reference_code",
        "reporter_id",
        "category",
        "description",
        "latitude",
        "longitude",
        "accuracy_meters",
        "zone_id",
        "source",
        "status",
        "duplicate_of_id",
        "created_at",
        "updated_at",
    },
    "incident_updates": {
        "id",
        "incident_id",
        "actor_id",
        "old_status",
        "new_status",
        "note",
        "created_at",
    },
    "risk_assessments": {
        "id",
        "incident_id",
        "model_version",
        "score",
        "level",
        "factors_json",
        "confidence",
        "data_gaps_json",
        "is_override",
        "override_reason",
        "assessed_at",
    },
    "audit_logs": {
        "id",
        "actor_id",
        "action",
        "target_type",
        "target_id",
        "details_json",
        "created_at",
    },
}

EXPECTED_FOREIGN_KEYS = {
    "zones": {
        ("region_id", "regions.id", "RESTRICT"),
        ("supervisor_id", "users.id", "RESTRICT"),
    },
    "incidents": {
        ("reporter_id", "users.id", "SET NULL"),
        ("zone_id", "zones.id", "RESTRICT"),
        ("duplicate_of_id", "incidents.id", "SET NULL"),
    },
    "incident_updates": {
        ("incident_id", "incidents.id", "RESTRICT"),
        ("actor_id", "users.id", "SET NULL"),
    },
    "risk_assessments": {
        ("incident_id", "incidents.id", "RESTRICT"),
    },
    "audit_logs": {
        ("actor_id", "users.id", "SET NULL"),
    },
}

EXPECTED_UNIQUE_COLUMNS = {
    "users": {("email",)},
    "incidents": {("reference_code",)},
}

EXPECTED_JSON_COLUMNS = {
    "regions": {"boundary_geojson"},
    "zones": {"boundary_geojson"},
    "risk_assessments": {"factors_json", "data_gaps_json"},
    "audit_logs": {"details_json"},
}

EXPECTED_TIMESTAMP_COLUMNS = {
    "users": {"created_at"},
    "incidents": {"created_at", "updated_at"},
    "incident_updates": {"created_at"},
    "risk_assessments": {"assessed_at"},
    "audit_logs": {"created_at"},
}


def _unique_column_sets(table) -> set[tuple[str, ...]]:
    return {
        tuple(col.name for col in constraint.columns)
        for constraint in table.constraints
        if isinstance(constraint, UniqueConstraint)
    }


def test_all_core_models_registered_on_shared_base() -> None:
    assert EXPECTED_TABLES.issubset(Base.metadata.tables.keys())
    assert {
        User.__table__.name,
        Region.__table__.name,
        Zone.__table__.name,
        Incident.__table__.name,
        IncidentUpdate.__table__.name,
        RiskAssessment.__table__.name,
        AuditLog.__table__.name,
    } == EXPECTED_TABLES
    assert User.metadata is Base.metadata


def test_mappers_configure_without_ambiguity() -> None:
    configure_mappers()

    duplicate_of = Incident.__mapper__.relationships["duplicate_of"]
    duplicates = Incident.__mapper__.relationships["duplicates"]
    assert duplicate_of.back_populates == "duplicates"
    assert duplicates.back_populates == "duplicate_of"
    assert {col.name for col in duplicate_of.local_columns} == {"duplicate_of_id"}
    assert {col.name for col in duplicate_of.remote_side} == {"id"}

    for model in (User, Region, Zone, Incident, IncidentUpdate, RiskAssessment, AuditLog):
        for rel in model.__mapper__.relationships:
            assert "delete" not in rel.cascade
            assert "delete-orphan" not in rel.cascade


def test_expected_columns_primary_keys_and_no_extra_columns() -> None:
    for table_name, expected_cols in EXPECTED_COLUMNS.items():
        table = Base.metadata.tables[table_name]
        assert set(table.columns.keys()) == expected_cols
        assert [col.name for col in table.primary_key.columns] == ["id"]


def test_foreign_keys_and_safe_ondelete_rules() -> None:
    for table_name, expected_fks in EXPECTED_FOREIGN_KEYS.items():
        table = Base.metadata.tables[table_name]
        actual_fks = {
            (fk.parent.name, fk.target_fullname, fk.ondelete)
            for fk in table.foreign_keys
        }
        assert actual_fks == expected_fks


def test_unique_constraints() -> None:
    for table_name, expected_uniques in EXPECTED_UNIQUE_COLUMNS.items():
        table = Base.metadata.tables[table_name]
        assert _unique_column_sets(table) == expected_uniques


def test_nullability_constraints() -> None:
    nullable_expectations = {
        "users": {"phone": True, "email": False, "password_hash": False, "role": False},
        "regions": {"name": False, "boundary_geojson": False, "is_active": False},
        "zones": {
            "region_id": False,
            "supervisor_id": False,
            "boundary_geojson": False,
            "is_active": False,
        },
        "incidents": {
            "reference_code": False,
            "reporter_id": True,
            "accuracy_meters": True,
            "zone_id": True,
            "source": False,
            "status": False,
            "duplicate_of_id": True,
            "created_at": False,
            "updated_at": False,
        },
        "incident_updates": {
            "incident_id": False,
            "actor_id": True,
            "old_status": True,
            "new_status": False,
            "note": True,
            "created_at": False,
        },
        "risk_assessments": {
            "incident_id": False,
            "model_version": False,
            "score": False,
            "level": False,
            "factors_json": False,
            "confidence": False,
            "data_gaps_json": False,
            "is_override": False,
            "override_reason": True,
            "assessed_at": False,
        },
        "audit_logs": {
            "actor_id": True,
            "action": False,
            "target_type": False,
            "target_id": True,
            "details_json": True,
            "created_at": False,
        },
    }

    for table_name, columns in nullable_expectations.items():
        table = Base.metadata.tables[table_name]
        for col_name, expected_nullable in columns.items():
            assert table.c[col_name].nullable is expected_nullable, (
                f"{table_name}.{col_name} nullable mismatch"
            )


def test_json_boolean_and_enum_definitions() -> None:
    for table_name, json_cols in EXPECTED_JSON_COLUMNS.items():
        table = Base.metadata.tables[table_name]
        for col_name in json_cols:
            assert isinstance(table.c[col_name].type, JSON)

    assert isinstance(Base.metadata.tables["risk_assessments"].c["is_override"].type, Boolean)

    assert [role.value for role in UserRole] == [
        "citizen",
        "operator",
        "rescue_team",
        "supervisor",
    ]
    assert [source.value for source in IncidentSource] == [
        "web_sos",
        "offline_sync",
        "demo",
    ]
    assert [level.value for level in RiskLevel] == [
        "LOW",
        "MEDIUM",
        "HIGH",
        "CRITICAL",
    ]

    assert Base.metadata.tables["users"].c["role"].type.enums == [
        "citizen",
        "operator",
        "rescue_team",
        "supervisor",
    ]
    assert Base.metadata.tables["incidents"].c["source"].type.enums == [
        "web_sos",
        "offline_sync",
        "demo",
    ]


def test_mysql_dialect_ddl_uses_datetime6_innodb_and_utf8mb4() -> None:
    dialect = mysql.dialect()

    for table_name in EXPECTED_TABLES:
        table = Base.metadata.tables[table_name]
        ddl = str(CreateTable(table).compile(dialect=dialect))
        assert "ENGINE=InnoDB" in ddl
        assert "CHARSET=utf8mb4" in ddl
        assert "COLLATE utf8mb4_unicode_ci" in ddl

    for table_name, ts_cols in EXPECTED_TIMESTAMP_COLUMNS.items():
        table = Base.metadata.tables[table_name]
        for col_name in ts_cols:
            compiled_type = table.c[col_name].type.compile(dialect=dialect)
            assert compiled_type == "DATETIME(6)", (
                f"{table_name}.{col_name} compiled to {compiled_type}"
            )

    users_ddl = str(CreateTable(Base.metadata.tables["users"]).compile(dialect=dialect))
    incidents_ddl = str(
        CreateTable(Base.metadata.tables["incidents"]).compile(dialect=dialect)
    )
    risk_ddl = str(
        CreateTable(Base.metadata.tables["risk_assessments"]).compile(dialect=dialect)
    )
    assert "CONSTRAINT user_role CHECK" in users_ddl
    assert "CONSTRAINT incident_source CHECK" in incidents_ddl
    assert "CONSTRAINT risk_level CHECK" in risk_ddl


class _NoOffsetTZ(tzinfo):
    def utcoffset(self, dt):
        return None

    def dst(self, dt):
        return None

    def tzname(self, dt):
        return None


def test_utc_datetime_converts_ist_and_preserves_microseconds_for_mysql() -> None:
    dialect = mysql.dialect()
    col_type = UTCDateTime()
    assert col_type.compile(dialect=dialect) == "DATETIME(6)"

    bind_proc = col_type.bind_processor(dialect)
    ist = timezone(timedelta(hours=5, minutes=30))
    ist_dt = datetime(2026, 12, 24, 16, 48, 31, 123456, tzinfo=ist)

    stored = bind_proc(ist_dt)
    assert stored == datetime(2026, 12, 24, 11, 18, 31, 123456)
    assert stored.tzinfo is None
    assert stored.microsecond == 123456


def test_utc_datetime_accepts_utc_and_preserves_none() -> None:
    dialect = mysql.dialect()
    col_type = UTCDateTime()
    bind_proc = col_type.bind_processor(dialect)
    result_proc = col_type.result_processor(dialect, None)

    utc_dt = datetime(2026, 12, 24, 11, 18, 31, 654321, tzinfo=timezone.utc)
    stored = bind_proc(utc_dt)
    assert stored == datetime(2026, 12, 24, 11, 18, 31, 654321)
    assert stored.tzinfo is None

    assert bind_proc(None) is None
    assert result_proc(None) is None


def test_utc_datetime_rejects_naive_datetimes() -> None:
    dialect = mysql.dialect()
    bind_proc = UTCDateTime().bind_processor(dialect)

    with pytest.raises(ValueError, match="Naive datetime values are not allowed"):
        bind_proc(datetime(2026, 12, 24, 11, 18, 31, 123456))

    with pytest.raises(ValueError, match="Naive datetime values are not allowed"):
        bind_proc(datetime(2026, 12, 24, 11, 18, 31, tzinfo=_NoOffsetTZ()))


def test_utc_datetime_restores_utc_timezone_on_retrieval() -> None:
    dialect = mysql.dialect()
    result_proc = UTCDateTime().result_processor(dialect, None)

    retrieved = result_proc(datetime(2026, 12, 24, 11, 18, 31, 987654))
    assert retrieved == datetime(2026, 12, 24, 11, 18, 31, 987654, tzinfo=timezone.utc)
    assert retrieved.tzinfo == timezone.utc
    assert retrieved.microsecond == 987654

    ist = timezone(timedelta(hours=5, minutes=30))
    normalized = result_proc(datetime(2026, 12, 24, 16, 48, 31, 987654, tzinfo=ist))
    assert normalized == datetime(2026, 12, 24, 11, 18, 31, 987654, tzinfo=timezone.utc)
    assert normalized.tzinfo == timezone.utc
