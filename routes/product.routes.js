const router = require("express").Router();
const validate = require("../middlewares/validate.middleware");
const { protect, authorize } = require("../middlewares/auth.middleware");
const {
  createProductSchema,
  updateProductSchema,
  listQuerySchema,
  idParamSchema,
} = require("../validators/product.validator");
const productController = require("../controllers/product.controller");

router.get("/", validate(listQuerySchema, "query"), productController.list);

router.get(
  "/admin/all",
  protect,
  authorize("admin"),
  validate(listQuerySchema, "query"),
  productController.adminList
);

router.get("/:idOrSlug", productController.getOne);

router.post(
  "/",
  protect,
  authorize("admin"),
  validate(createProductSchema),
  productController.create
);

router.patch(
  "/:id",
  protect,
  authorize("admin"),
  validate(idParamSchema, "params"),
  validate(updateProductSchema),
  productController.update
);

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  validate(idParamSchema, "params"),
  productController.remove
);

module.exports = router;