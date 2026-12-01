"""Integracao Polar.

Mantido como modulo separado do dominio de recuperacao: trocar de dispositivo
no futuro deve exigir apenas um novo provedor que alimente SleepRecord e
RecoveryRecord (CLAUDE.md Fase 5).
"""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Any

from sqlalchemy import (
    CheckConstraint,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User


class PolarCredential(Base, TimestampMixin):
    """Tokens OAuth 2.0 da Polar. Ficam apenas no backend, cifrados em repouso."""

    __tablename__ = "polar_credentials"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True
    )
    # Identificador do usuario no AccessLink.
    polar_user_id: Mapped[str] = mapped_column(String(64), nullable=False, unique=True)
    # Valor cifrado — nunca o token em texto puro, nunca exposto em logs ou API.
    access_token_encrypted: Mapped[str] = mapped_column(Text, nullable=False)
    token_type: Mapped[str] = mapped_column(String(32), nullable=False, default="bearer")
    expires_at: Mapped[datetime | None] = mapped_column()
    scope: Mapped[str | None] = mapped_column(String(255))
    registered_at: Mapped[datetime | None] = mapped_column()
    last_synced_at: Mapped[datetime | None] = mapped_column()
    revoked_at: Mapped[datetime | None] = mapped_column()

    user: Mapped[User] = relationship(back_populates="polar_credential")


class PolarActivity(Base, TimestampMixin):
    """Atividade sincronizada do AccessLink."""

    __tablename__ = "polar_activities"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    # Chave da Polar: evita duplicar atividades em sincronizacoes repetidas.
    external_activity_id: Mapped[str] = mapped_column(String(128), nullable=False)
    start_time: Mapped[datetime] = mapped_column(nullable=False, index=True)
    duration_seconds: Mapped[int | None] = mapped_column()
    average_heart_rate: Mapped[int | None] = mapped_column()
    max_heart_rate: Mapped[int | None] = mapped_column()
    calories: Mapped[int | None] = mapped_column()
    sport: Mapped[str | None] = mapped_column(String(64))
    # Payload bruto preservado: a API pode expor campos que ainda nao mapeamos.
    raw_data: Mapped[dict[str, Any] | None] = mapped_column(JSONB)

    user: Mapped[User] = relationship(back_populates="polar_activities")

    __table_args__ = (
        UniqueConstraint("user_id", "external_activity_id", name="polar_activity_unique"),
        CheckConstraint(
            "average_heart_rate IS NULL OR (average_heart_rate > 0 AND average_heart_rate < 260)",
            name="avg_hr_range",
        ),
        CheckConstraint(
            "max_heart_rate IS NULL OR (max_heart_rate > 0 AND max_heart_rate < 260)",
            name="max_hr_range",
        ),
        Index("ix_polar_activities_user_start", "user_id", "start_time"),
    )


class PolarSyncLog(Base, TimestampMixin):
    """Historico de sincronizacoes, incluindo falhas (CLAUDE.md 3.6)."""

    __tablename__ = "polar_sync_logs"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    started_at: Mapped[datetime] = mapped_column(nullable=False)
    finished_at: Mapped[datetime | None] = mapped_column()
    succeeded: Mapped[bool] = mapped_column(nullable=False, default=False)
    trigger: Mapped[str] = mapped_column(String(16), nullable=False, default="manual")
    activities_imported: Mapped[int] = mapped_column(nullable=False, default=0)
    sleep_records_imported: Mapped[int] = mapped_column(nullable=False, default=0)
    recovery_records_imported: Mapped[int] = mapped_column(nullable=False, default=0)
    # Mensagem tecnica do erro, sem dados pessoais.
    error_message: Mapped[str | None] = mapped_column(Text)
    duration_seconds: Mapped[float | None] = mapped_column(Numeric(8, 3))

    __table_args__ = (
        CheckConstraint("trigger IN ('manual', 'scheduled', 'webhook')", name="trigger_values"),
    )
