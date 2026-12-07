const router = require("express").Router();

const authRoutes = require("./auth.routes");
const userRoutes = require("./user.routes");

router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Readify API is running 🚀",
    endpoints: {
      auth: "/api/auth",
      users: "/api/users",
    },
  });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);

module.exports = router;