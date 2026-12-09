const jwt = require("jsonwebtoken");
const env = require("../config/env");
const User = require("../models/user.model");
const ApiError = require("../utils/ApiError");

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

async function register({ name, email, password }) {
  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, "Email already registered");

  const user = await User.create({ name, email, password });
  return { user, token: signToken(user) };
}

async function login({ email, password }) {
  const user = await User.findOne({ email }).select("+password");
  if (!user || !user.password) throw new ApiError(401, "Incorrect email or password");

  const ok = await user.comparePassword(password);
  if (!ok) throw new ApiError(401, "Incorrect email or password");

  user.password = undefined;
  return { user, token: signToken(user) };
}

async function getMe(userId) {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  return user;
}

async function syncUser({ email, name, photoURL }) {
  const existing = await User.findOne({ email });
  if (existing) return { user: existing, created: false };

  const displayName = name.length >= 2 ? name : email.split("@")[0].padEnd(2, "_");

  try {
    const user = await User.create({ name: displayName, email, photoURL });
    return { user, created: true };
  } catch (error) {
    if (error.code !== 11000) throw error;
    const raced = await User.findOne({ email });
    if (!raced) throw error;
    return { user: raced, created: false };
  }
}

module.exports = { register, login, getMe, signToken, syncUser };