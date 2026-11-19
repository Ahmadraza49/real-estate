import mongoose from "mongoose";

export const TYPES = ["house", "apartment", "villa", "plot", "commercial"];

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    type: { type: String, enum: TYPES, required: true },
    status: { type: String, enum: ["for-sale", "sold"], default: "for-sale" },
    city: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    area: { type: Number, required: true, min: 0 }, // sq ft
    bedrooms: { type: Number, default: 0 },
    bathrooms: { type: Number, default: 0 },
    parking: { type: Number, default: 0 },
    yearBuilt: Number,
    images: { type: [String], validate: (v) => v.length > 0 },
    features: [String],
    featured: { type: Boolean, default: false },
    location: { lat: Number, lng: Number },
    agent: { name: String, phone: String, email: String },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

propertySchema.index({ title: "text", address: "text", city: "text", description: "text" });

export default mongoose.model("Property", propertySchema);
