import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  _id: {
    type: String, // Clerk ID
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['rider', 'driver'],
    required: true
  }
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
