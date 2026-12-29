import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ["user", "admin", "demo"], default: "user" },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Property" }],
    // forgot-password: only a hash of the emailed token is stored, so a database leak can't be used to reset
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
    // logins issued before this moment stop working (set whenever the password changes)
    passwordChangedAt: Date,
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
  // one second back, so the login issued right after the change (JWT times are whole seconds) stays valid
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
});

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

export default mongoose.model("User", userSchema);
