"""Divisoes, treinos, exercicios do treino e series."""

from __future__ import annotations

import uuid
from datetime import date as date_type
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    Enum,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin
from app.models.enums import WorkoutStatus

if TYPE_CHECKING:
    from app.models.exercise import Exercise
    from app.models.user import User


class WorkoutSplit(Base, TimestampMixin):
    """Divisao de treinamento (PPL, ABC, Upper/Lower, personalizada)."""

    __tablename__ = "workout_splits"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    is_active: Mapped[bool] = mapped_column(default=True, nullable=False)

    user: Mapped[User] = relationship(back_populates="splits")
    workouts: Mapped[list[Workout]] = relationship(back_populates="split")

    __table_args__ = (UniqueConstraint("user_id", "name", name="split_name_per_user"),)


class Workout(Base, TimestampMixin):
    __tablename__ = "workouts"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    split_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("workout_splits.id", ondelete="SET NULL"), index=True
    )
    # Data separada do horario de inicio: a consistencia e contada por dia.
    date: Mapped[date_type] = mapped_column(nullable=False, index=True)
    started_at: Mapped[datetime | None] = mapped_column()
    finished_at: Mapped[datetime | None] = mapped_column()
    duration_seconds: Mapped[int | None] = mapped_column()
    status: Mapped[WorkoutStatus] = mapped_column(
        Enum(WorkoutStatus, name="workout_status"),
        nullable=False,
        default=WorkoutStatus.PLANNED,
        index=True,
    )
    name: Mapped[str | None] = mapped_column(String(120))
    notes: Mapped[str | None] = mapped_column(Text)

    user: Mapped[User] = relationship(back_populates="workouts")
    split: Mapped[WorkoutSplit | None] = relationship(back_populates="workouts")
    exercises: Mapped[list[WorkoutExercise]] = relationship(
        back_populates="workout",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="WorkoutExercise.position",
    )

    __table_args__ = (
        CheckConstraint(
            "duration_seconds IS NULL OR duration_seconds >= 0", name="duration_non_negative"
        ),
        Index("ix_workouts_user_date", "user_id", "date"),
    )


class WorkoutExercise(Base, TimestampMixin):
    """Um exercicio dentro de um treino, na ordem definida pelo usuario."""

    __tablename__ = "workout_exercises"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    workout_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("workouts.id", ondelete="CASCADE"), nullable=False, index=True
    )
    exercise_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("exercises.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    position: Mapped[int] = mapped_column(nullable=False)
    target_sets: Mapped[int | None] = mapped_column()
    # Faixa alvo de repeticoes, ex.: 8-10.
    target_repetitions: Mapped[str | None] = mapped_column(String(32))
    rest_seconds: Mapped[int | None] = mapped_column()
    notes: Mapped[str | None] = mapped_column(Text)

    workout: Mapped[Workout] = relationship(back_populates="exercises")
    exercise: Mapped[Exercise] = relationship(back_populates="workout_entries")
    sets: Mapped[list[ExerciseSet]] = relationship(
        back_populates="workout_exercise",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="ExerciseSet.set_number",
    )

    __table_args__ = (
        UniqueConstraint("workout_id", "position", name="position_per_workout"),
        CheckConstraint("position >= 0", name="position_non_negative"),
        CheckConstraint("rest_seconds IS NULL OR rest_seconds >= 0", name="rest_non_negative"),
    )


class ExerciseSet(Base, TimestampMixin):
    """Serie efetivamente registrada."""

    __tablename__ = "exercise_sets"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    workout_exercise_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("workout_exercises.id", ondelete="CASCADE"), nullable=False, index=True
    )
    set_number: Mapped[int] = mapped_column(nullable=False)
    # Numeric evita erro de ponto flutuante em cargas como 27,5 kg.
    weight_kg: Mapped[float | None] = mapped_column(Numeric(6, 2))
    repetitions: Mapped[int | None] = mapped_column()
    # Percepcao subjetiva de esforco (1-10) e repeticoes em reserva (0-10).
    rpe: Mapped[float | None] = mapped_column(Numeric(3, 1))
    rir: Mapped[int | None] = mapped_column()
    is_warmup: Mapped[bool] = mapped_column(default=False, nullable=False)
    completed_at: Mapped[datetime | None] = mapped_column()

    workout_exercise: Mapped[WorkoutExercise] = relationship(back_populates="sets")

    __table_args__ = (
        UniqueConstraint("workout_exercise_id", "set_number", name="set_number_per_exercise"),
        CheckConstraint("set_number >= 1", name="set_number_positive"),
        CheckConstraint("weight_kg IS NULL OR weight_kg >= 0", name="weight_non_negative"),
        CheckConstraint("repetitions IS NULL OR repetitions >= 0", name="repetitions_non_negative"),
        CheckConstraint("rpe IS NULL OR (rpe >= 1 AND rpe <= 10)", name="rpe_range"),
        CheckConstraint("rir IS NULL OR (rir >= 0 AND rir <= 10)", name="rir_range"),
    )
