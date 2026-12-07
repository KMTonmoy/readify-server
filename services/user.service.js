const User = require("../models/user.model");
const ApiError = require("../utils/ApiError");

async function getProfile(userId) {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  return user;
}

async function updateProfile(userId, data) {
  const allowed = ["name", "photoURL"];
  const updates = {};
  for (const key of allowed) if (data[key] !== undefined) updates[key] = data[key];

  const user = await User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true,
  });
  if (!user) throw new ApiError(404, "User not found");
  return user;
}

module.exports = { getProfile, updateProfile };