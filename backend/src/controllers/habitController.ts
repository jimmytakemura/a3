import { Response } from 'express';
import { AuthRequest } from '../types';
import { HabitService } from '../services/habitService';
import { body, validationResult } from 'express-validator';

const habitService = new HabitService();

export const createHabitValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('frequency').optional().isIn(['daily', 'weekly', 'monthly']),
];

export const getHabits = async (req: AuthRequest, res: Response) => {
  try {
    const habits = await habitService.getHabits(req.userId!);
    res.json(habits);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getHabit = async (req: AuthRequest, res: Response) => {
  try {
    const habit = await habitService.getHabit(req.params.id, req.userId!);
    res.json(habit);
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

export const createHabit = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const habit = await habitService.createHabit(req.userId!, req.body);
    res.status(201).json(habit);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const updateHabit = async (req: AuthRequest, res: Response) => {
  try {
    const habit = await habitService.updateHabit(req.params.id, req.userId!, req.body);
    res.json(habit);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const completeHabit = async (req: AuthRequest, res: Response) => {
  try {
    const habit = await habitService.completeHabit(req.params.id, req.userId!);
    res.json(habit);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteHabit = async (req: AuthRequest, res: Response) => {
  try {
    const result = await habitService.deleteHabit(req.params.id, req.userId!);
    res.json(result);
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};
