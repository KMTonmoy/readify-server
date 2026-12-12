const jwt = require("jsonwebtoken");
const env = require("../config/env");
const ApiError = require("../utils/ApiError");
const User = require("../models/user.model");
const asyncHandler = require("../utils/asyncHandler");
const {
  verifyFirebaseIdToken,
  isFirebaseToken,
} = require("../utils/firebaseToken");

function readToken(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

const protect = asyncHandler(async (req, res, next) => {
  const token = readToken(req);
  if (!token) throw new ApiError(401, "Not authenticated");

  let user;

  if (isFirebaseToken(token)) {
    const decoded = await verifyFirebaseIdToken(token);
    user = await User.findOne({ email: decoded.email });
    if (!user) throw new ApiError(401, "Profile not synced yet");

    if (user.role === "admin" && !decoded.emailVerified) {
      throw new ApiError(403, "Verify your email to use admin access");
    }
  } else {
    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
    } catch {
      throw new ApiError(401, "Invalid or expired token");
    }
    user = await User.findById(payload.id);
    if (!user) throw new ApiError(401, "User no longer exists");
  }

  req.user = user;
  next();
});

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new ApiError(403, "Forbidden"));
  }
  next();
};

module.exports = { protect, authorize };