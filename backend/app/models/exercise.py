"""Catalogo de exercicios."""

from __future__ import annotations

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import Enum, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin
from app.models.enums import Equipment, ExerciseType, MuscleRole

if TYPE_CHECKING:
    from app.models.muscle import ExerciseMuscle, MuscleGroup
    from app.models.prediction import PerformancePrediction
    from app.models.workout import WorkoutExercise


class Exercise(Base, TimestampMixin):
    __tablename__ = "exercises"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(160), nullable=False, unique=True, index=True)
    description: Mapped[str | None] = mapped_column(Text)
    equipment: Mapped[Equipment] = mapped_column(
        Enum(Equipment, name="equipment"), nullable=False, default=Equipment.OTHER
    )
    exercise_type: Mapped[ExerciseType] = mapped_column(
        Enum(ExerciseType, name="exercise_type"), nullable=False, default=ExerciseType.COMPOUND
    )
    # Exercicios unilaterais registram carga por lado (ex.: 30 kg de cada lado).
    is_unilateral: Mapped[bool] = mapped_column(default=False, nullable=False)

    muscle_links: Mapped[list[ExerciseMuscle]] = relationship(
        back_populates="exercise", cascade="all, delete-orphan", passive_deletes=True
    )
    workout_entries: Mapped[list[WorkoutExercise]] = relationship(back_populates="exercise")
    predictions: Mapped[list[PerformancePrediction]] = relationship(back_populates="exercise")

    @property
    def primary_muscles(self) -> list[MuscleGroup]:
        return [link.muscle_group for link in self.muscle_links if link.role is MuscleRole.PRIMARY]

    @property
    def secondary_muscles(self) -> list[MuscleGroup]:
        return [link.muscle_group for link in self.muscle_links if link.role is MuscleRole.SECONDARY]
