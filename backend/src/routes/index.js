import { Router } from 'express';
import authRoutes from './authRoutes.js';
import hallRoutes from './hallRoutes.js';
import myHallRoutes from './myHallRoutes.js';
import requestRoutes from './requestRoutes.js';
import adminRoutes from './adminRoutes.js';
import uploadRoutes from './uploadRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/halls', hallRoutes);
router.use('/my-hall', myHallRoutes);
router.use('/requests', requestRoutes);
router.use('/admin', adminRoutes);
router.use('/upload', uploadRoutes);

export default router;
