const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const authService = require("../services/auth.service");

const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.register(req.body);
  ApiResponse.created(res, { user, token }, "Account created");
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body);
  ApiResponse.success(res, { user, token }, "Logged in");
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user._id);
  ApiResponse.success(res, { user }, "Profile fetched");
});

const sync = asyncHandler(async (req, res) => {
  const { user, created } = await authService.syncUser(req.body);
  if (created) return ApiResponse.created(res, { user, created }, "User saved");
  ApiResponse.success(res, { user, created }, "User already exists");
});

module.exports = { register, login, me, sync };
