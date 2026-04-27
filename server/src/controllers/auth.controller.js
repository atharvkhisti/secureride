import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { logAudit } from '../middleware/auditLogger.js';

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRE,
  });
};

const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = generateToken(user._id);

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role
    });

    // Log success
    await logAudit('REGISTER_SUCCESS', req, { userId: user._id, role });

    sendTokenResponse(user, 201, res);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check for user
    // Include password field explicitly because it has select: false
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      await logAudit('LOGIN_FAILED', req, { email, reason: 'user_not_found' }, 'warn');
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if locked out
    if (user.isLocked()) {
      await logAudit('LOGIN_LOCKED_ATTEMPT', req, { email }, 'warn');
      return res.status(403).json({ error: 'Account is temporarily locked due to too many failed login attempts.' });
    }

    // Check if password matches
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      // Increment login attempts and lock if necessary (Account Takeover Protection)
      user.loginAttempts += 1;
      
      if (user.loginAttempts >= 5) {
        user.lockUntil = Date.now() + 15 * 60 * 1000; // Lock for 15 mins
        await logAudit('ACCOUNT_LOCKED', req, { userId: user._id }, 'critical');
      }
      
      await user.save({ validateBeforeSave: false });
      
      await logAudit('LOGIN_FAILED', req, { userId: user._id, reason: 'invalid_password' }, 'warn');
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Reset login attempts on successful login
    if (user.loginAttempts > 0) {
      user.loginAttempts = 0;
      user.lockUntil = undefined;
      await user.save({ validateBeforeSave: false });
    }

    await logAudit('LOGIN_SUCCESS', req, { userId: user._id });

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    await logAudit('LOGOUT_SUCCESS', req, { userId: req.user.id });
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
