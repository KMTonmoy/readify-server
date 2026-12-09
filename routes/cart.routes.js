const router = require("express").Router();
const validate = require("../middlewares/validate.middleware");
const { protect } = require("../middlewares/auth.middleware");
const {
  addItemSchema,
  updateItemSchema,
  productParamSchema,
} = require("../validators/cart.validator");
const cartController = require("../controllers/cart.controller");

router.use(protect);

router.get("/", cartController.getCart);
router.post("/items", validate(addItemSchema), cartController.addItem);
router.patch(
  "/items/:productId",
  validate(productParamSchema, "params"),
  validate(updateItemSchema),
  cartController.updateItem
);
router.delete(
  "/items/:productId",
  validate(productParamSchema, "params"),
  cartController.removeItem
);
router.delete("/", cartController.clearCart);

module.exports = router;