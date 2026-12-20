import mongoose from "mongoose";
import Post from "../models/Post.js";
import cloudinary from "../config/cloudinary.js";

function cloudinaryEnabled() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export async function getPosts(req, res) {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const filter = req.query.filter;
  const query = {};

  if (req.query.username) query.username = req.query.username;
  if (filter === "mine") {
    if (!req.user) return res.status(401).json({ message: "Authentication required for My Posts" });
    query.userId = req.user._id;
  }

  // Efficient indexed sort plus skip/limit pagination.
  const [posts, totalPosts] = await Promise.all([
    Post.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Post.countDocuments(query)
  ]);
  const totalPages = Math.ceil(totalPosts / limit);
  res.json({ posts, page, limit, totalPosts, totalPages, hasMore: page < totalPages });
}

export async function createPost(req, res) {
  const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
  let image = typeof req.body.image === "string" ? req.body.image.trim() : "";

  if (req.file) {
    if (req.file.size > 3 * 1024 * 1024) {
      return res.status(400).json({ message: "Image must be 3 MB or smaller" });
    }
    if (cloudinaryEnabled()) {
      const uploaded = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "social-feed", resource_type: "image" },
          (error, result) => (error ? reject(error) : resolve(result))
        );
        stream.end(req.file.buffer);
      });
      image = uploaded.secure_url;
    } else {
      image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    }
  }

  if (!text && !image) {
    return res.status(400).json({ message: "A post must include text or an image" });
  }
  const post = await Post.create({
    userId: req.user._id,
    username: req.user.username,
    text,
    image
  });
  res.status(201).json(post);
}

export async function toggleLike(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Post not found" });
  }
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  const index = post.likes.findIndex((like) => like.userId.toString() === req.user._id.toString());
  if (index >= 0) post.likes.splice(index, 1);
  else post.likes.push({ userId: req.user._id, username: req.user.username });
  await post.save();
  res.json({
    postId: post._id,
    likes: post.likes,
    likesCount: post.likes.length,
    isLiked: index < 0
  });
}

export async function addComment(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Post not found" });
  }
  const text = req.body.text?.trim();
  if (!text) return res.status(400).json({ message: "Comment text is required" });
  if (text.length > 1000) return res.status(400).json({ message: "Comment cannot exceed 1000 characters" });
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  const comment = {
    userId: req.user._id,
    username: req.user.username,
    text,
    createdAt: new Date()
  };
  post.comments.push(comment);
  await post.save();
  const saved = post.comments[post.comments.length - 1];
  res.status(201).json({
    postId: post._id,
    comment: saved,
    comments: post.comments,
    commentsCount: post.comments.length
  });
}

export async function deletePost(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Post not found" });
  }
  const post = await Post.findOne({ _id: req.params.id, userId: req.user._id });
  if (!post) return res.status(403).json({ message: "You can only delete your own posts" });
  await post.deleteOne();
  res.json({ message: "Post deleted", postId: req.params.id });
}
