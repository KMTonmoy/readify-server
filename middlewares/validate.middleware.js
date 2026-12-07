const ApiError = require("../utils/ApiError");

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.errors.map((e) => ({
      path: e.path.join("."),
      message: e.message,
    }));
    return next(new ApiError(400, "Validation failed", details));
  }
  req.body = result.data;
  next();
};

module.exports = validate;