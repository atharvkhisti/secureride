import express from 'express';
import { getAvailableRides, acceptRide, getMyAssignedRides, completeRide } from '../controllers/driver.controller.js';
import { protect } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import { checkRideOwnership } from '../middleware/ownership.js';
import { apiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// All routes require authentication and driver role
router.use(protect);
router.use(rbac('driver'));
router.use(apiLimiter);

router.get('/available-rides', getAvailableRides);
router.patch('/rides/:id/accept', acceptRide);
router.get('/rides', getMyAssignedRides);
router.patch('/rides/:id/complete', checkRideOwnership, completeRide);

export default router;
