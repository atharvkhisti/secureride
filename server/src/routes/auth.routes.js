import express from 'express';
import { getAuth } from '@clerk/express';
import { User } from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/sync', async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    let user = await User.findById(auth.userId);
    if (!user) {
      // Resolve duplicate key error by deleting legacy user with same email
      const legacyUser = await User.findOne({ email: req.body.email });
      if (legacyUser) {
        await User.deleteOne({ _id: legacyUser._id });
      }

      user = await User.create({
        _id: auth.userId,
        email: req.body.email,
        name: req.body.name || 'Clerk User',
        role: req.body.role || 'rider'
      });
    } else if (req.body.role && user.role !== req.body.role) {
      user.role = req.body.role;
      await user.save();
    }
    res.status(200).json({ data: user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/me', protect, async (req, res) => {
  res.status(200).json({ data: req.user });
});

export default router;
