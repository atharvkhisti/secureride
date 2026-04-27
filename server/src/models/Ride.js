import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const locationSchema = new mongoose.Schema({
  address: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true }
}, { _id: false });

const rideSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: uuidv4 // Use UUID for IDOR prevention
  },
  riderId: {
    type: String,
    ref: 'User',
    required: true
  },
  driverId: {
    type: String,
    ref: 'User',
    default: null
  },
  pickup: {
    type: locationSchema,
    required: true
  },
  dropoff: {
    type: locationSchema,
    required: true
  },
  status: {
    type: String,
    enum: ['requested', 'accepted', 'in_progress', 'completed', 'cancelled'],
    default: 'requested'
  },
  fare: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

export const Ride = mongoose.model('Ride', rideSchema);
