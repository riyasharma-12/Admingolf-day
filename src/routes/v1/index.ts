import { Router } from 'express';
import authRoutes from './authRoutes';


const router = Router();

// API v1 routes
router.use('/auth', authRoutes);

export default router;

