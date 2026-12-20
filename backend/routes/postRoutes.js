import express from "express";
import { getPosts, createPost, toggleLike, addComment, deletePost } from "../controllers/postController.js";
import { authMiddleware, optionalAuth } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();
router.get("/", optionalAuth, getPosts);
router.post("/", authMiddleware, upload.single("image"), createPost);
router.post("/:id/like", authMiddleware, toggleLike);
router.post("/:id/comment", authMiddleware, addComment);
router.delete("/:id", authMiddleware, deletePost);

export default router;
