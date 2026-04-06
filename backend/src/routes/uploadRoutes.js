import { Router } from 'express';
import multer from 'multer';
import { uploadHallImages } from '../controllers/uploadController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 6 * 1024 * 1024 }
});

router.post(
  '/',
  authenticate,
  authorizeRoles('owner', 'admin'),
  upload.array('images', 10),
  uploadHallImages
);

export default router;
