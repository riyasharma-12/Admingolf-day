import { Router } from 'express';
import v1Routes from './v1';

const router = Router();

// API versioning - mount versioned routes
router.use('/v1', v1Routes);

export default router;

