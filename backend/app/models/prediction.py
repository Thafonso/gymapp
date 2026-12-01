"""Projecoes do modulo Performance Intelligence (CLAUDE.md 4)."""

from __future__ import annotations

import uuid
from datetime import date as date_type
from typing import TYPE_CHECKING, Any

from sqlalchemy import (
    CheckConstraint,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
    Uuid,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.exercise import Exercise
    from app.models.user import User


class PerformancePrediction(Base, TimestampMixin):
    """Estimativa, nunca certeza: guarda a justificativa e os dados de entrada."""

    __tablename__ = "performance_predictions"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    exercise_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("exercises.id", ondelete="CASCADE"), nullable=False, index=True
    )
    prediction_date: Mapped[date_type] = mapped_column(nullable=False, index=True)

    # Desempenho esperado em formato estruturado (carga, faixa de reps, series).
    expected_performance: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    # Grau de confianca de 0 a 1.
    confidence: Mapped[float] = mapped_column(Numeric(3, 2), nullable=False)
    # Texto interpretavel apresentado ao usuario.
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    positive_factors: Mapped[list[str] | None] = mapped_column(JSONB)
    negative_factors: Mapped[list[str] | None] = mapped_column(JSONB)
    # Fotografia das entradas usadas, para auditar a previsao depois.
    input_snapshot: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    # Qual estrategia gerou a previsao: regras simples no inicio, modelo depois.
    model_version: Mapped[str] = mapped_column(String(32), nullable=False, default="rules-v1")

    user: Mapped[User] = relationship(back_populates="predictions")
    exercise: Mapped[Exercise] = relationship(back_populates="predictions")

    __table_args__ = (
        CheckConstraint("confidence >= 0 AND confidence <= 1", name="confidence_range"),
        Index("ix_predictions_user_exercise_date", "user_id", "exercise_id", "prediction_date"),
    )
