const env = require("../config/env");

function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let details = err.details || null;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation error";
    details = Object.values(err.errors).map((e) => e.message);
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = "Duplicate field value";
    details = err.keyValue;
  }

  if (env.nodeEnv !== "production") {
    console.error("💥", err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    details,
    ...(env.nodeEnv !== "production" && { stack: err.stack }),
  });
}

module.exports = errorHandler;