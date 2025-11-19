import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    text: { type: String, required: true },
    imageUrls: [String],
    status: {
      type: String,
      enum: ["in-progress", "approved", "declined"],
      default: "in-progress",
    },
    reason: { type: String },
  },

  { timestamps: true }
);

export default mongoose.models.Review || mongoose.model("Review", reviewSchema);
