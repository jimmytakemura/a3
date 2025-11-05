import { Router } from 'express';
import { getStats } from '../controllers/statsController';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * @swagger
 * /stats:
 *   get:
 *     summary: Get productivity statistics
 *     tags: [Stats]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics data
 */
router.get('/', authenticate, getStats);

export default router;
