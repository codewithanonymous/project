import { Router } from 'express';
import {
  addOccupiedDates,
  createHall,
  getHallDetails,
  getOccupiedDates,
  listHalls,
  updateHall
} from '../controllers/hallController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', listHalls);
router.post('/', authenticate, authorizeRoles('owner'), createHall);
router.put('/:id', authenticate, authorizeRoles('owner', 'admin'), updateHall);
router.post(
  '/:id/dates',
  authenticate,
  authorizeRoles('owner', 'admin'),
  addOccupiedDates
);
router.get('/:id/dates', getOccupiedDates);
router.get('/:id', getHallDetails);

export default router;
