"""Grupos musculares e vinculo com exercicios (base do mapa muscular)."""

from __future__ import annotations

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import Enum, ForeignKey, String, UniqueConstraint, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin
from app.models.enums import AnatomicalRegion, BodyView, MuscleRole

if TYPE_CHECKING:
    from app.models.exercise import Exercise


class MuscleGroup(Base, TimestampMixin):
    __tablename__ = "muscle_groups"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    # Identificador estavel usado pelo SVG do mapa muscular (ex.: "pectoralis_major").
    slug: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    anatomical_region: Mapped[AnatomicalRegion] = mapped_column(
        Enum(AnatomicalRegion, name="anatomical_region"), nullable=False, index=True
    )
    # Em qual vista o musculo aparece no mapa.
    body_view: Mapped[BodyView] = mapped_column(Enum(BodyView, name="body_view"), nullable=False)

    exercise_links: Mapped[list[ExerciseMuscle]] = relationship(
        back_populates="muscle_group", cascade="all, delete-orphan", passive_deletes=True
    )


class ExerciseMuscle(Base):
    """Associacao exercicio <-> musculo, com o papel (primario ou secundario)."""

    __tablename__ = "exercise_muscles"

    exercise_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("exercises.id", ondelete="CASCADE"), primary_key=True
    )
    muscle_group_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("muscle_groups.id", ondelete="CASCADE"), primary_key=True
    )
    role: Mapped[MuscleRole] = mapped_column(Enum(MuscleRole, name="muscle_role"), nullable=False)

    exercise: Mapped[Exercise] = relationship(back_populates="muscle_links")
    muscle_group: Mapped[MuscleGroup] = relationship(back_populates="exercise_links")

    __table_args__ = (
        UniqueConstraint("exercise_id", "muscle_group_id", name="exercise_muscle_unique"),
    )
