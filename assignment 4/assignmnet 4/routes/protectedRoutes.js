const express = require('express');
const User = require('../models/User');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Accessible to any authenticated user (user or admin)
router.get('/dashboard', authenticateToken, authorizeRoles('user', 'admin'), (req, res) => {
  return res.status(200).json({
    message: `Welcome ${req.user.username} to the protected dashboard`,
    user: req.user,
  });
});

// Accessible only to admins (RBAC)
router.get('/admin', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const users = await User.listAllUsers();
    return res.status(200).json({
      message: 'Admin access granted',
      requestedBy: req.user.username,
      totalUsers: users.length,
      users,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
