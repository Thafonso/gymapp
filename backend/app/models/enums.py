"""Enumeracoes do dominio de treinamento."""

from enum import StrEnum


class WorkoutStatus(StrEnum):
    PLANNED = "planned"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    SKIPPED = "skipped"


class ExerciseType(StrEnum):
    COMPOUND = "compound"
    ISOLATION = "isolation"
    CARDIO = "cardio"
    MOBILITY = "mobility"


class Equipment(StrEnum):
    BARBELL = "barbell"
    DUMBBELL = "dumbbell"
    MACHINE = "machine"
    CABLE = "cable"
    SMITH = "smith"
    BODYWEIGHT = "bodyweight"
    KETTLEBELL = "kettlebell"
    BAND = "band"
    OTHER = "other"


class AnatomicalRegion(StrEnum):
    """Regiao usada pelo mapa muscular (frente/costas)."""

    CHEST = "chest"
    BACK = "back"
    SHOULDERS = "shoulders"
    ARMS = "arms"
    FOREARMS = "forearms"
    CORE = "core"
    GLUTES = "glutes"
    THIGHS = "thighs"
    CALVES = "calves"
    NECK = "neck"


class BodyView(StrEnum):
    FRONT = "front"
    BACK = "back"


class MuscleRole(StrEnum):
    PRIMARY = "primary"
    SECONDARY = "secondary"


class RecoverySource(StrEnum):
    """Mantem o modulo de recuperacao independente do dispositivo."""

    POLAR = "polar"
    MANUAL = "manual"
