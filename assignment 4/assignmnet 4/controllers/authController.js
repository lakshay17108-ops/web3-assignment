const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const appEvents = require('../events/appEvents');

const ALLOWED_ROLES = ['user', 'admin'];

async function signup(req, res, next) {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        message: 'Username, email, and password are required',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long',
      });
    }

    const assignedRole = role ? String(role).toLowerCase() : 'user';
    if (!ALLOWED_ROLES.includes(assignedRole)) {
      return res.status(400).json({
        message: 'Role must be either user or admin',
      });
    }

    const existingUser = await User.findUserByEmailOrUsername({ email, username });
    if (existingUser) {
      return res.status(409).json({
        message: 'User with that email or username already exists',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const createdUser = await User.createUser({
      username,
      email,
      password: hashedPassword,
      role: assignedRole,
    });

    const userId = String(createdUser._id);
    appEvents.emit('user:registered', {
      id: userId,
      username: createdUser.username,
      email: createdUser.email,
      role: createdUser.role,
    });

    return res.status(201).json({
      message: 'User registered',
      id: userId,
      username: createdUser.username,
      email: createdUser.email,
    });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, username, password } = req.body;

    if ((!email && !username) || !password) {
      return res.status(400).json({
        message: 'Email (or username) and password are required',
      });
    }

    const user = await User.findUserByEmailOrUsername({ email, username });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const payload = {
      id: String(user._id),
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    });

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000,
    });

    appEvents.emit('user:loggedIn', payload);

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: payload,
    });
  } catch (error) {
    return next(error);
  }
}

function logout(_req, res) {
  res.clearCookie('token');
  return res.status(200).json({ message: 'Logged out successfully' });
}

async function getProfile(req, res, next) {
  try {
    const user = await User.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json({ user });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  signup,
  login,
  logout,
  getProfile,
};
