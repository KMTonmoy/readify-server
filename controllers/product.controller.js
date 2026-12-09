const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const productService = require("../services/product.service");

const list = asyncHandler(async (req, res) => {
  const data = await productService.list(req.query);
  ApiResponse.success(res, data, "Products fetched");
});

const adminList = asyncHandler(async (req, res) => {
  const data = await productService.list(req.query, { includeInactive: true });
  ApiResponse.success(res, data, "Products fetched");
});

const getOne = asyncHandler(async (req, res) => {
  const product = await productService.getByIdOrSlug(req.params.idOrSlug);
  ApiResponse.success(res, { product }, "Product fetched");
});

const create = asyncHandler(async (req, res) => {
  const product = await productService.create(req.body, req.user._id);
  ApiResponse.created(res, { product }, "Product created");
});

const update = asyncHandler(async (req, res) => {
  const product = await productService.update(req.params.id, req.body);
  ApiResponse.success(res, { product }, "Product updated");
});

const remove = asyncHandler(async (req, res) => {
  await productService.remove(req.params.id);
  ApiResponse.success(res, null, "Product deleted");
});

module.exports = { list, adminList, getOne, create, update, remove };