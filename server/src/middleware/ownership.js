import { Ride } from '../models/Ride.js';
import { AuditLog } from '../models/AuditLog.js';

// Resource ownership verification middleware (IDOR prevention)
// Ensures users can only access their own rides
export const checkRideOwnership = async (req, res, next) => {
  try {
    const ride = await Ride.findById(req.params.id);
    
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    let isOwner = false;

    // Check ownership based on role
    if (req.user.role === 'rider' && ride.riderId === req.user.id) {
      isOwner = true;
    } else if (req.user.role === 'driver' && ride.driverId === req.user.id) {
      isOwner = true;
    }

    if (!isOwner) {
      // Log IDOR attempt
      await AuditLog.create({
        userId: req.user._id,
        action: 'IDOR_ATTEMPT',
        ip: req.ip,
        userAgent: req.get('user-agent'),
        details: { 
          resource: 'Ride',
          resourceId: req.params.id,
          role: req.user.role
        },
        severity: 'critical'
      });

      return res.status(403).json({ error: 'You do not have permission to access this resource' });
    }

    // Attach ride to request to avoid querying it again in the controller
    req.ride = ride;
    next();
  } catch (error) {
    next(error);
  }
};
