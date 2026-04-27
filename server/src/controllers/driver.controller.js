import { Ride } from '../models/Ride.js';
import { logAudit } from '../middleware/auditLogger.js';

export const getAvailableRides = async (req, res, next) => {
  try {
    const rides = await Ride.find({ status: 'requested', driverId: null }).sort('createdAt');

    res.status(200).json({
      success: true,
      count: rides.length,
      data: rides
    });
  } catch (error) {
    next(error);
  }
};

export const acceptRide = async (req, res, next) => {
  try {
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    if (ride.status !== 'requested') {
      return res.status(400).json({ error: 'Ride is no longer available' });
    }

    ride.driverId = req.user.id;
    ride.status = 'accepted';
    await ride.save();

    await logAudit('RIDE_ACCEPTED', req, { rideId: ride._id });

    res.status(200).json({
      success: true,
      data: ride
    });
  } catch (error) {
    next(error);
  }
};

export const getMyAssignedRides = async (req, res, next) => {
  try {
    // Ownership enforced implicitly by only querying rides with driver's ID
    const rides = await Ride.find({ driverId: req.user.id }).sort('-createdAt');

    res.status(200).json({
      success: true,
      count: rides.length,
      data: rides
    });
  } catch (error) {
    next(error);
  }
};

export const completeRide = async (req, res, next) => {
  try {
    // Ownership enforced by checkRideOwnership middleware
    const ride = req.ride;

    if (!['accepted', 'in_progress'].includes(ride.status)) {
      return res.status(400).json({ error: 'Only accepted or in-progress rides can be completed' });
    }

    ride.status = 'completed';
    await ride.save();

    await logAudit('RIDE_COMPLETED', req, { rideId: ride._id });

    res.status(200).json({
      success: true,
      data: ride
    });
  } catch (error) {
    next(error);
  }
};
