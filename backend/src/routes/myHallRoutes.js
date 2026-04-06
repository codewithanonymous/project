import { Router } from 'express';
import { getMyHall } from '../controllers/hallController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, authorizeRoles('owner'), getMyHall);

export default router;
