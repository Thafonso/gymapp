"""Sono e recuperacao.

Agnostico de dispositivo: `source` registra a origem do dado, para que um
provedor diferente da Polar possa alimentar as mesmas tabelas.
"""

from __future__ import annotations

import uuid
from datetime import date as date_type
from typing import TYPE_CHECKING, Any

from sqlalchemy import (
    CheckConstraint,
    Enum,
    ForeignKey,
    Numeric,
    String,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin
from app.models.enums import RecoverySource

if TYPE_CHECKING:
    from app.models.user import User


class SleepRecord(Base, TimestampMixin):
    __tablename__ = "sleep_records"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    # Dia a que o sono se refere (a noite que termina nessa data).
    date: Mapped[date_type] = mapped_column(nullable=False, index=True)
    duration_seconds: Mapped[int | None] = mapped_column()
    # Indicadores que podem nao existir conforme conta e dispositivo.
    sleep_score: Mapped[int | None] = mapped_column()
    sleep_quality: Mapped[str | None] = mapped_column(String(32))
    continuity: Mapped[float | None] = mapped_column(Numeric(4, 2))
    source: Mapped[RecoverySource] = mapped_column(
        Enum(RecoverySource, name="recovery_source"), nullable=False, default=RecoverySource.POLAR
    )
    raw_data: Mapped[dict[str, Any] | None] = mapped_column(JSONB)

    user: Mapped[User] = relationship(back_populates="sleep_records")

    __table_args__ = (
        UniqueConstraint("user_id", "date", "source", name="sleep_per_day_source"),
        CheckConstraint(
            "duration_seconds IS NULL OR duration_seconds >= 0",
            name="sleep_duration_non_negative",
        ),
        CheckConstraint(
            "sleep_score IS NULL OR (sleep_score >= 1 AND sleep_score <= 100)",
            name="sleep_score_range",
        ),
    )


class RecoveryRecord(Base, TimestampMixin):
    __tablename__ = "recovery_records"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    date: Mapped[date_type] = mapped_column(nullable=False, index=True)
    resting_heart_rate: Mapped[int | None] = mapped_column()
    heart_rate_variability: Mapped[float | None] = mapped_column(Numeric(6, 2))
    recovery_score: Mapped[int | None] = mapped_column()
    source: Mapped[RecoverySource] = mapped_column(
        Enum(RecoverySource, name="recovery_source"), nullable=False, default=RecoverySource.POLAR
    )
    raw_data: Mapped[dict[str, Any] | None] = mapped_column(JSONB)

    user: Mapped[User] = relationship(back_populates="recovery_records")

    __table_args__ = (
        UniqueConstraint("user_id", "date", "source", name="recovery_per_day_source"),
        CheckConstraint(
            "resting_heart_rate IS NULL OR (resting_heart_rate > 0 AND resting_heart_rate < 200)",
            name="resting_hr_range",
        ),
        CheckConstraint(
            "recovery_score IS NULL OR (recovery_score >= 1 AND recovery_score <= 100)",
            name="recovery_score_range",
        ),
    )
