import Joi from 'joi';

const locationSchema = Joi.object({
  address: Joi.string().min(5).max(100).required().messages({
    'string.empty': 'Address is required',
    'string.min': 'Address must be at least 5 characters long',
    'string.max': 'Address cannot exceed 100 characters'
  }),
  lat: Joi.number().min(-90).max(90).required().messages({
    'number.base': 'Latitude must be a number',
    'number.min': 'Latitude must be between -90 and 90',
    'number.max': 'Latitude must be between -90 and 90'
  }),
  lng: Joi.number().min(-180).max(180).required().messages({
    'number.base': 'Longitude must be a number',
    'number.min': 'Longitude must be between -180 and 180',
    'number.max': 'Longitude must be between -180 and 180'
  })
});

export const bookRideSchema = Joi.object({
  pickup: locationSchema.required(),
  dropoff: locationSchema.required()
});
