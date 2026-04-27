import express from 'express';
import { bookRide, getMyRides, getRide, cancelRide } from '../controllers/rider.controller.js';
import { protect } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import { checkRideOwnership } from '../middleware/ownership.js';
import { validate } from '../middleware/validate.js';
import { bookRideSchema } from '../validators/ride.validator.js';
import { apiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// All routes require authentication and rider role
router.use(protect);
router.use(rbac('rider'));
router.use(apiLimiter);

router.post('/rides', validate(bookRideSchema), bookRide);
router.get('/rides', getMyRides);
router.get('/rides/:id', checkRideOwnership, getRide);
router.patch('/rides/:id/cancel', checkRideOwnership, cancelRide);

export default router;
