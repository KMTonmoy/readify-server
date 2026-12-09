const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const ApiError = require("../utils/ApiError");
const { MAX_PER_ITEM } = require("../config/constants");

const PRODUCT_FIELDS =
  "title slug author price oldPrice stock image cover accent text isActive";

const round = (value) => Math.round(value * 100) / 100;

function describeItem(entry, product) {
  const productId = String(entry.product);
  const quantity = entry.quantity;

  if (!product || !product.isActive) {
    return {
      productId,
      quantity,
      status: "unavailable",
      issue: "This book is no longer available. Please remove it from your cart.",
      stock: 0,
      maxQuantity: 0,
      adjustTo: null,
      lineTotal: 0,
      product: null,
    };
  }

  const stock = product.stock;
  const maxQuantity = Math.min(stock, MAX_PER_ITEM);
  let status = "ok";
  let issue = null;
  let adjustTo = null;

  if (stock <= 0) {
    status = "out_of_stock";
    issue = "Out of stock. Please remove it from your cart.";
  } else if (quantity > stock) {
    status = "exceeds_stock";
    issue = `Only ${stock} in stock but you selected ${quantity}. Please reduce the quantity.`;
    adjustTo = maxQuantity;
  }

  return {
    productId,
    quantity,
    status,
    issue,
    stock,
    maxQuantity,
    adjustTo,
    lineTotal: status === "ok" ? round(product.price * quantity) : 0,
    product: {
      id: product.id,
      title: product.title,
      slug: product.slug,
      author: product.author,
      price: product.price,
      oldPrice: product.oldPrice,
      image: product.image,
      cover: product.cover,
      accent: product.accent,
      text: product.text,
    },
  };
}

async function buildView(cart) {
  const entries = cart ? cart.items : [];
  const ids = entries.map((entry) => entry.product);
  const products = ids.length
    ? await Product.find({ _id: { $in: ids } }).select(PRODUCT_FIELDS)
    : [];
  const byId = new Map(products.map((product) => [product.id, product]));

  const items = entries.map((entry) =>
    describeItem(entry, byId.get(String(entry.product)))
  );

  const issues = items.filter((item) => item.status !== "ok").length;
  const subtotal = round(items.reduce((sum, item) => sum + item.lineTotal, 0));
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items,
    summary: {
      lines: items.length,
      itemCount,
      subtotal,
      issues,
      canCheckout: items.length > 0 && issues === 0,
    },
  };
}

function assertQuantity(product, quantity) {
  if (!product || !product.isActive) throw new ApiError(404, "Product not found");

  if (quantity > MAX_PER_ITEM) {
    throw new ApiError(
      400,
      `You can order at most ${MAX_PER_ITEM} copies of one book.`,
      { code: "MAX_PER_ITEM", productId: product.id, requested: quantity, available: MAX_PER_ITEM }
    );
  }

  if (product.stock <= 0) {
    throw new ApiError(409, `"${product.title}" is out of stock.`, {
      code: "OUT_OF_STOCK",
      productId: product.id,
      requested: quantity,
      available: 0,
    });
  }

  if (quantity > product.stock) {
    throw new ApiError(
      409,
      `Only ${product.stock} of "${product.title}" in stock. You requested ${quantity}. Please reduce the quantity.`,
      {
        code: "INSUFFICIENT_STOCK",
        productId: product.id,
        requested: quantity,
        available: product.stock,
      }
    );
  }
}

async function findProduct(productId) {
  return Product.findById(productId).select(PRODUCT_FIELDS);
}

async function getCart(userId) {
  const cart = await Cart.findOne({ user: userId });
  return buildView(cart);
}

async function addItem(userId, { productId, quantity }) {
  const product = await findProduct(productId);
  if (!product || !product.isActive) throw new ApiError(404, "Product not found");

  const existing = await Cart.findOne({ user: userId, "items.product": productId }).select(
    "items.$"
  );
  const current = existing ? existing.items[0].quantity : 0;
  const total = current + quantity;

  assertQuantity(product, total);

  if (existing) {
    await Cart.updateOne(
      { user: userId, "items.product": productId },
      { $set: { "items.$.quantity": total } }
    );
  } else {
    await Cart.updateOne({ user: userId }, { $setOnInsert: { user: userId } }, { upsert: true });

    const pushed = await Cart.updateOne(
      { user: userId, "items.product": { $ne: productId } },
      { $push: { items: { product: productId, quantity } } }
    );

    if (pushed.modifiedCount === 0) {
      await Cart.updateOne(
        { user: userId, "items.product": productId },
        { $set: { "items.$.quantity": Math.min(total, product.stock, MAX_PER_ITEM) } }
      );
    }
  }

  return getCart(userId);
}

async function updateItem(userId, productId, quantity) {
  const inCart = await Cart.exists({ user: userId, "items.product": productId });
  if (!inCart) throw new ApiError(404, "Item is not in your cart");

  const product = await findProduct(productId);
  assertQuantity(product, quantity);

  await Cart.updateOne(
    { user: userId, "items.product": productId },
    { $set: { "items.$.quantity": quantity } }
  );

  return getCart(userId);
}

async function removeItem(userId, productId) {
  await Cart.updateOne({ user: userId }, { $pull: { items: { product: productId } } });
  return getCart(userId);
}

async function clearCart(userId) {
  await Cart.updateOne({ user: userId }, { $set: { items: [] } });
  return getCart(userId);
}

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };