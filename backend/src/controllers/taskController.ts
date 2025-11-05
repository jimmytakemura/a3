import { Response } from 'express';
import { AuthRequest } from '../types';
import { TaskService } from '../services/taskService';
import { body, validationResult } from 'express-validator';

const taskService = new TaskService();

export const createTaskValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('status').optional().isIn(['pending', 'in-progress', 'completed']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
];

export const getTasks = async (req: AuthRequest, res: Response) => {
  try {
    const { status, date } = req.query;
    const tasks = await taskService.getTasks(req.userId!, {
      status: status as string,
      date: date as string,
    });
    res.json(tasks);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getTask = async (req: AuthRequest, res: Response) => {
  try {
    const task = await taskService.getTask(req.params.id, req.userId!);
    res.json(task);
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

export const createTask = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const task = await taskService.createTask(req.userId!, req.body);
    res.status(201).json(task);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const updateTask = async (req: AuthRequest, res: Response) => {
  try {
    const task = await taskService.updateTask(req.params.id, req.userId!, req.body);
    res.json(task);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response) => {
  try {
    const result = await taskService.deleteTask(req.params.id, req.userId!);
    res.json(result);
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};
