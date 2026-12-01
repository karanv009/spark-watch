import { Router } from 'express';
import authRouter from './auth.js';
import buildingsRouter from './buildings.js';
import usersRouter from './users.js';

const router = Router();

router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/buildings', buildingsRouter);

// Remaining feature routers to mount next:
// - /meters
// - /readings
// - /analytics
// - /thresholds
// - /alerts
// - /targets

export default router;
