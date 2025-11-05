import { Response } from 'express';
import { AuthRequest } from '../types';
import { StatsService } from '../services/statsService';

const statsService = new StatsService();

export const getStats = async (req: AuthRequest, res: Response) => {
  try {
    const stats = await statsService.getStats(req.userId!);
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
