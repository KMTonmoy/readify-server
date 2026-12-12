const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, lowercase: true, trim: true },
    label: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    author: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: "", trim: true, maxlength: 3000 },
    highlights: { type: [String], default: [] },
    category: { type: categorySchema, required: true },
    language: { type: String, default: "English", trim: true },
    firstPublished: { type: Number },
    pages: { type: Number },
    publisher: { type: String, trim: true },
    isbn: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, min: 0, default: null },
    stock: { type: Number, required: true, min: 0, default: 0, validate: Number.isInteger },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    badge: { type: String, default: "", trim: true, maxlength: 20 },
    cover: { type: String, default: "" },
    accent: { type: String, default: "" },
    text: { type: String, default: "" },
    image: { type: String, default: "" },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (value) => value.length <= 4,
        message: "A product can have at most 4 images",
      },
    },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(doc, ret) {
        delete ret._id;
        return ret;
      },
    },
  }
);

productSchema.index({ "category.slug": 1, isActive: 1 });
productSchema.index({ price: 1 });
productSchema.index({ title: 1 });

module.exports = mongoose.model("Product", productSchema);