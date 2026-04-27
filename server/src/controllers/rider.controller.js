import { Ride } from '../models/Ride.js';
import { logAudit } from '../middleware/auditLogger.js';

// Calculate mock fare based on distance (simplified)
const calculateMockFare = (pickup, dropoff) => {
  // Simple distance calculation (Euclidean distance for mock purposes)
  const dist = Math.sqrt(
    Math.pow(pickup.lat - dropoff.lat, 2) + Math.pow(pickup.lng - dropoff.lng, 2)
  );
  // Basic rate calculation: Base fare ($5) + dist multiplier
  const baseFare = 5.0;
  const fare = baseFare + (dist * 100);
  return Number(fare.toFixed(2));
};

export const bookRide = async (req, res, next) => {
  try {
    const { pickup, dropoff } = req.body;
    
    const fare = calculateMockFare(pickup, dropoff);

    const ride = await Ride.create({
      riderId: req.user.id,
      pickup,
      dropoff,
      fare
    });

    await logAudit('RIDE_BOOKED', req, { rideId: ride._id, fare });

    res.status(201).json({
      success: true,
      data: ride
    });
  } catch (error) {
    next(error);
  }
};

export const getMyRides = async (req, res, next) => {
  try {
    // Ownership enforced implicitly by only querying rides with user's ID
    const rides = await Ride.find({ riderId: req.user.id }).sort('-createdAt');

    res.status(200).json({
      success: true,
      count: rides.length,
      data: rides
    });
  } catch (error) {
    next(error);
  }
};

export const getRide = async (req, res, next) => {
  try {
    // Ownership enforced by checkRideOwnership middleware
    // Ride is already attached to req.ride
    res.status(200).json({
      success: true,
      data: req.ride
    });
  } catch (error) {
    next(error);
  }
};

export const cancelRide = async (req, res, next) => {
  try {
    // Ownership enforced by checkRideOwnership middleware
    const ride = req.ride;

    if (ride.status !== 'requested') {
      return res.status(400).json({ error: 'Cannot cancel a ride that has already been accepted or completed' });
    }

    ride.status = 'cancelled';
    await ride.save();

    await logAudit('RIDE_CANCELLED', req, { rideId: ride._id });

    res.status(200).json({
      success: true,
      data: ride
    });
  } catch (error) {
    next(error);
  }
};
