const express = require('express');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Mock User Database with 3 distinct roles
const USERS = [
  {
    id: 1,
    email: 'admin@example.com',
    password: 'ChangeMe123!',
    name: 'Platform Administrator',
    role: 'ADMIN',
    studioName: 'All Studios',
  },
  {
    id: 2,
    email: 'studio@example.com',
    password: 'Studio123!',
    name: 'Apex Studio Manager',
    role: 'STUDIO',
    studioName: 'Apex Photography Studio',
  },
  {
    id: 3,
    email: 'john@example.com',
    password: 'Client123!',
    name: 'John Doe',
    role: 'CLIENT',
    clientGalleryId: 1, // Assigned Summer Wedding 2026 gallery
  },
];

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body || {};

  const user = USERS.find((u) => u.email.toLowerCase() === (email || '').toLowerCase() && u.password === password);

  if (user) {
    const userPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      studioName: user.studioName,
      clientGalleryId: user.clientGalleryId,
    };

    const accessToken = jwt.sign(
      userPayload,
      process.env.JWT_SECRET || 'demo-secret-key-change-in-production',
      { expiresIn: process.env.JWT_EXPIRY || '1h' }
    );

    const refreshToken = jwt.sign(
      userPayload,
      process.env.JWT_REFRESH_SECRET || 'demo-refresh-secret-key',
      { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }
    );

    return res.json({
      accessToken,
      refreshToken,
      user: userPayload,
    });
  }

  return res.status(401).json({ message: 'Invalid email or password' });
});

// POST /api/auth/refresh
router.post('/refresh', (req, res) => {
  const { refreshToken } = req.body || {};

  if (!refreshToken) {
    return res.status(400).json({ message: 'Refresh token is required' });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'demo-refresh-secret-key');
    const userPayload = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role,
      studioName: decoded.studioName,
      clientGalleryId: decoded.clientGalleryId,
    };

    const accessToken = jwt.sign(
      userPayload,
      process.env.JWT_SECRET || 'demo-secret-key-change-in-production',
      { expiresIn: process.env.JWT_EXPIRY || '1h' }
    );

    return res.json({ accessToken });
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  return res.json({ message: 'Logged out' });
});

module.exports = router;
