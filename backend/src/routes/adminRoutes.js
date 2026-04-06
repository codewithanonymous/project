import { Router } from 'express';
import {
  deleteHallByAdmin,
  listAdminHalls,
  listRequests,
  listUsers,
  reviewRequest,
  updateHallListingStatus
} from '../controllers/adminController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));

router.get('/requests', listRequests);
router.put('/requests/:id', reviewRequest);
router.get('/users', listUsers);
router.get('/halls', listAdminHalls);
router.put('/halls/:id/status', updateHallListingStatus);
router.delete('/halls/:id', deleteHallByAdmin);

export default router;
