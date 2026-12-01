"""Usuario e metas de treinamento."""

from __future__ import annotations

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, String, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.polar import PolarActivity, PolarCredential
    from app.models.prediction import PerformancePrediction
    from app.models.recovery import RecoveryRecord, SleepRecord
    from app.models.workout import Workout, WorkoutSplit


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    # Meta semanal de frequencia (CLAUDE.md 3.2).
    weekly_workout_goal: Mapped[int] = mapped_column(default=4, nullable=False)

    # Consentimento explicito para analisar dados de saude (CLAUDE.md 7).
    health_data_consent: Mapped[bool] = mapped_column(default=False, nullable=False)

    splits: Mapped[list[WorkoutSplit]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )
    workouts: Mapped[list[Workout]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )
    polar_activities: Mapped[list[PolarActivity]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )
    polar_credential: Mapped[PolarCredential | None] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True, uselist=False
    )
    sleep_records: Mapped[list[SleepRecord]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )
    recovery_records: Mapped[list[RecoveryRecord]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )
    predictions: Mapped[list[PerformancePrediction]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )

    __table_args__ = (
        CheckConstraint("weekly_workout_goal BETWEEN 1 AND 14", name="weekly_goal_range"),
    )
