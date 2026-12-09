const mongoose = require("mongoose");
const { MAX_PER_ITEM } = require("../config/constants");

const itemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: MAX_PER_ITEM,
      validate: Number.isInteger,
    },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: { type: [itemSchema], default: [] },
  },
  { timestamps: true }
);

cartSchema.index({ "items.product": 1 });

module.exports = mongoose.model("Cart", cartSchema);