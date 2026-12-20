import mongoose from "mongoose";

const likeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    username: { type: String, required: true }
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    username: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const postSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    username: { type: String, required: true, trim: true },
    text: { type: String, default: "", trim: true, maxlength: 1000 },
    image: { type: String, default: "" },
    likes: { type: [likeSchema], default: [] },
    comments: { type: [commentSchema], default: [] }
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });

// A post must contain at least text or an image; comments and likes never create collections.
postSchema.pre("validate", function ensureContent() {
  if (!this.text?.trim() && !this.image?.trim()) {
    this.invalidate("text", "A post must include text or an image");
  }
});

export default mongoose.model("Post", postSchema);
