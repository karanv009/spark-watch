import { Router } from 'express';
import authRouter from './auth.js';
import usersRouter from './users.js';

const router = Router();

router.use('/auth', authRouter);
router.use('/users', usersRouter);

// Remaining feature routers to mount next:
// - /buildings
// - /meters
// - /readings
// - /analytics
// - /thresholds
// - /alerts
// - /targets

export default router;
