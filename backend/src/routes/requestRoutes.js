import { Router } from 'express';
import multer from 'multer';
import { createContactRequest } from '../controllers/requestController.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 10,
    fileSize: 5 * 1024 * 1024
  }
});

router.post('/', upload.array('images', 10), createContactRequest);

export default router;
