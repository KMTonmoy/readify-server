const Product = require("../models/product.model");
const Cart = require("../models/cart.model");
const ApiError = require("../utils/ApiError");

const SORTS = {
  featured: { createdAt: 1 },
  newest: { createdAt: -1 },
  "price-asc": { price: 1, _id: 1 },
  "price-desc": { price: -1, _id: 1 },
  rating: { rating: -1, title: 1 },
};

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function uniqueSlug(base) {
  const root = base || "book";
  let candidate = root;
  while (await Product.exists({ slug: candidate })) {
    candidate = `${root}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return candidate;
}

function buildFilter(query, includeInactive) {
  const filter = {};
  if (!includeInactive) filter.isActive = true;

  if (query.q) {
    const pattern = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ title: pattern }, { author: pattern }];
  }
  if (query.category) filter["category.slug"] = query.category;

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {};
    if (query.minPrice !== undefined) filter.price.$gte = query.minPrice;
    if (query.maxPrice !== undefined) filter.price.$lte = query.maxPrice;
  }

  if (query.inStock === "true") filter.stock = { $gt: 0 };
  if (query.inStock === "false") filter.stock = 0;

  return filter;
}

async function list(query, { includeInactive = false } = {}) {
  const { page, limit, sort } = query;
  const filter = buildFilter(query, includeInactive);

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(SORTS[sort] || SORTS.featured)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
  };
}

async function getByIdOrSlug(key, { includeInactive = false } = {}) {
  const filter = OBJECT_ID.test(key) ? { _id: key } : { slug: key.toLowerCase() };
  if (!includeInactive) filter.isActive = true;

  const product = await Product.findOne(filter);
  if (!product) throw new ApiError(404, "Product not found");
  return product;
}

async function create(data, userId) {
  let slug;
  if (data.slug) {
    if (await Product.exists({ slug: data.slug })) {
      throw new ApiError(409, "Slug already in use");
    }
    slug = data.slug;
  } else {
    slug = await uniqueSlug(slugify(data.title));
  }

  return Product.create({
    ...data,
    slug,
    image: data.images[0],
    createdBy: userId,
  });
}

async function update(id, data) {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, "Product not found");

  const price = data.price !== undefined ? data.price : product.price;
  const oldPrice = data.oldPrice !== undefined ? data.oldPrice : product.oldPrice;
  if (oldPrice != null && oldPrice <= price) {
    throw new ApiError(400, "oldPrice must be greater than price");
  }

  if (data.slug && data.slug !== product.slug) {
    if (await Product.exists({ slug: data.slug, _id: { $ne: product._id } })) {
      throw new ApiError(409, "Slug already in use");
    }
  }

  if (data.images) data.image = data.images[0];

  product.set(data);
  await product.save();
  return product;
}

async function remove(id) {
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new ApiError(404, "Product not found");

  await Cart.updateMany(
    { "items.product": product._id },
    { $pull: { items: { product: product._id } } }
  );

  return product;
}

module.exports = { list, getByIdOrSlug, create, update, remove };