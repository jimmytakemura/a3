import { Request } from 'express';

export interface AuthRequest extends Request {
  userId?: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface TaskInput {
  title: string;
  description?: string;
  date: string;
  status?: string;
  priority?: string;
}

export interface HabitInput {
  name: string;
  frequency?: string;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  password?: string;
}
