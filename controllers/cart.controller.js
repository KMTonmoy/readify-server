const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const cartService = require("../services/cart.service");

const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user._id);
  ApiResponse.success(res, { cart }, "Cart fetched");
});

const addItem = asyncHandler(async (req, res) => {
  const cart = await cartService.addItem(req.user._id, req.body);
  ApiResponse.success(res, { cart }, "Added to cart");
});

const updateItem = asyncHandler(async (req, res) => {
  const cart = await cartService.updateItem(
    req.user._id,
    req.params.productId,
    req.body.quantity
  );
  ApiResponse.success(res, { cart }, "Cart updated");
});

const removeItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeItem(req.user._id, req.params.productId);
  ApiResponse.success(res, { cart }, "Removed from cart");
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.user._id);
  ApiResponse.success(res, { cart }, "Cart cleared");
});

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };