import { Router } from 'express';
import authRouter from './auth.js';
import buildingsRouter from './buildings.js';
import usersRouter from './users.js';
import dashboardRouter from './dashboard.js';
import issuesRouter from './issues.js';
import { alertsRouter, analyticsRouter, metersRouter, readingsRouter, targetsRouter, thresholdsRouter } from './monitoring.js';

const router = Router();

router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/dashboard', dashboardRouter);
router.use('/issues', issuesRouter);
router.use('/buildings', buildingsRouter);

router.use('/meters', metersRouter);
router.use('/readings', readingsRouter);

router.use('/analytics', analyticsRouter);

router.use('/thresholds', thresholdsRouter);
router.use('/alerts', alertsRouter);

router.use('/targets', targetsRouter);

export default router;
