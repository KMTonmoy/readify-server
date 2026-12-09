const router = require("express").Router();
const validate = require("../middlewares/validate.middleware");
const { authLimiter } = require("../middlewares/rateLimit.middleware");
const { protect } = require("../middlewares/auth.middleware");
const {
  registerSchema,
  loginSchema,
  syncSchema,
} = require("../validators/auth.validator");
const authController = require("../controllers/auth.controller");

router.post("/register", authLimiter, validate(registerSchema), authController.register);
router.post("/login", authLimiter, validate(loginSchema), authController.login);
router.post("/sync", validate(syncSchema), authController.sync);
router.get("/me", protect, authController.me);

module.exports = router;