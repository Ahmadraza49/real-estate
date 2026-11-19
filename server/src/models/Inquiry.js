import mongoose from "mongoose";

export const KINDS = ["inquiry", "viewing", "sell"];

const inquirySchema = new mongoose.Schema(
  {
    kind: { type: String, enum: KINDS, default: "inquiry" },
    property: { type: mongoose.Schema.Types.ObjectId, ref: "Property" },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    message: { type: String, maxlength: 2000, default: "" },
    contactMethod: { type: String, enum: ["phone", "email", "whatsapp"], default: "phone" },
    // viewing appointment
    viewingDate: Date,
    viewingTime: { type: String, trim: true },
    // "sell your property" submissions
    sell: {
      type: { type: String, trim: true },
      city: { type: String, trim: true },
      address: { type: String, trim: true },
      price: Number,
      area: Number,
      bedrooms: Number,
    },
    // photos sent with a "sell" request (compressed in the browser, stored as data URLs)
    images: { type: [String], default: undefined },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Inquiry", inquirySchema);
