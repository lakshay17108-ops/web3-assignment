const mongoose = require('mongoose');
const { isMongoConnected } = require('../config/db');
const { createLocalStore } = require('../config/localStore');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
  },
  { timestamps: true, versionKey: false }
);

const UserModel = mongoose.model('User', userSchema);
const localUsers = createLocalStore('users');

function sanitizeUser(user) {
  if (!user) return null;
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete obj.password;
  return obj;
}

async function createUser({ username, email, password, role = 'user' }) {
  const normalizedEmail = email.toLowerCase().trim();
  const normalizedUsername = username.trim();

  if (isMongoConnected()) {
    const user = await UserModel.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password,
      role,
    });
    return user.toObject();
  }

  return localUsers.create({
    username: normalizedUsername,
    email: normalizedEmail,
    password,
    role,
  });
}

async function findUserByEmailOrUsername({ email, username }) {
  const conditions = [];
  if (email) conditions.push({ email: email.toLowerCase().trim() });
  if (username) conditions.push({ username: username.trim() });
  if (conditions.length === 0) return null;

  if (isMongoConnected()) {
    const user = await UserModel.findOne({ $or: conditions });
    return user ? user.toObject() : null;
  }

  return localUsers.findOne({ $or: conditions });
}

async function findUserById(id) {
  if (isMongoConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const user = await UserModel.findById(id).select('-password');
    return user ? user.toObject() : null;
  }

  const user = await localUsers.findById(id);
  return sanitizeUser(user);
}

async function listAllUsers() {
  if (isMongoConnected()) {
    const users = await UserModel.find().select('-password').sort({ createdAt: 1 });
    return users.map((u) => u.toObject());
  }

  const users = await localUsers.find({});
  return users.map(sanitizeUser);
}

module.exports = {
  UserModel,
  createUser,
  findUserByEmailOrUsername,
  findUserById,
  listAllUsers,
};
