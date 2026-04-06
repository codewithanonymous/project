import { Router } from 'express';
import { bootstrapAdmin, login } from '../controllers/authController.js';

const router = Router();

router.post('/login', login);
router.post('/bootstrap-admin', bootstrapAdmin);

export default router;
