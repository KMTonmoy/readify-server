const { z } = require("zod");
const { MAX_PER_ITEM } = require("../config/constants");

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

const addItemSchema = z.object({
  productId: objectId,
  quantity: z.coerce.number().int().min(1).max(MAX_PER_ITEM).default(1),
});

const updateItemSchema = z.object({
  quantity: z.coerce.number().int().min(1).max(MAX_PER_ITEM),
});

const productParamSchema = z.object({ productId: objectId });

module.exports = { addItemSchema, updateItemSchema, productParamSchema };