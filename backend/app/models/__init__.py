"""Modelos de dominio.

Importados aqui para que `Base.metadata` conheca todas as tabelas
(necessario para o autogenerate do Alembic).
"""

from app.models.enums import (
    AnatomicalRegion,
    BodyView,
    Equipment,
    ExerciseType,
    MuscleRole,
    RecoverySource,
    WorkoutStatus,
)
from app.models.exercise import Exercise
from app.models.muscle import ExerciseMuscle, MuscleGroup
from app.models.polar import PolarActivity, PolarCredential, PolarSyncLog
from app.models.prediction import PerformancePrediction
from app.models.recovery import RecoveryRecord, SleepRecord
from app.models.user import User
from app.models.workout import ExerciseSet, Workout, WorkoutExercise, WorkoutSplit

__all__ = [
    "AnatomicalRegion",
    "BodyView",
    "Equipment",
    "Exercise",
    "ExerciseMuscle",
    "ExerciseSet",
    "ExerciseType",
    "MuscleGroup",
    "MuscleRole",
    "PerformancePrediction",
    "PolarActivity",
    "PolarCredential",
    "PolarSyncLog",
    "RecoveryRecord",
    "RecoverySource",
    "SleepRecord",
    "User",
    "Workout",
    "WorkoutExercise",
    "WorkoutSplit",
    "WorkoutStatus",
]
