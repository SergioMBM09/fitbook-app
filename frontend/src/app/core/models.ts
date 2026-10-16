export type Difficulty = 'PRINCIPIANTE' | 'INTERMEDIO' | 'AVANZADO';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  roles: string[];
}

export interface Exercise {
  id: number;
  name: string;
  description: string | null;
  muscleGroup: string;
  difficulty: Difficulty;
  durationMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export type ExercisePayload = Omit<Exercise, 'id' | 'createdAt' | 'updatedAt'>;

export interface Routine {
  id: number;
  name: string;
  description: string | null;
  goal: string;
  active: boolean;
  exercises: Exercise[];
  createdAt: string;
  updatedAt: string;
}

export interface RoutinePayload {
  name: string;
  description: string | null;
  goal: string;
  active: boolean;
  exerciseIds: number[];
}

export interface Dashboard {
  user: UserProfile;
  routineCount: number;
  activeRoutineCount: number;
  exerciseCount: number;
  recentActivities: { type: 'RUTINA' | 'EJERCICIO'; title: string; occurredAt: string }[];
}
