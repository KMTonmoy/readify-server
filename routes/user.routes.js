const router = require("express").Router();
const { protect } = require("../middlewares/auth.middleware");
const userController = require("../controllers/user.controller");

router.get("/profile", protect, userController.getProfile);
router.patch("/profile", protect, userController.updateProfile);

module.exports = router;