import { useState } from "react";
import { Avatar, Card, CardContent, Divider, IconButton, Box, Stack, Typography, Button, Snackbar, Alert, Menu, MenuItem } from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import CommentSection, { relativeTime } from "./CommentSection";
import LikesDialog from "./LikesDialog";
import { useNavigate } from "react-router-dom";

export default function PostCard({ post, onDeleted, onChanged }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [likesOpen, setLikesOpen] = useState(false);
  const [snackbar, setSnackbar] = useState("");
  const [anchorEl, setAnchorEl] = useState(null);
  const isLiked = post.likes?.some((like) => like.userId?.toString() === user?.id?.toString());

  // Optimistic like toggle updates immediately, then reconciles or rolls back.
  async function toggleLike() {
    if (!user) { navigate("/login"); return; }
    const previous = post;
    const liked = !isLiked;
    const likes = liked
      ? [...post.likes, { userId: user.id, username: user.username }]
      : post.likes.filter((like) => like.userId?.toString() !== user.id?.toString());
    onChanged({ ...post, likes });
    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      onChanged({ ...post, likes: data.likes });
    } catch {
      onChanged(previous);
      setSnackbar("Could not update like");
    }
  }

  async function deletePost() {
    try {
      await api.delete(`/posts/${post._id}`);
      onDeleted(post._id);
    } catch (err) {
      setSnackbar(err.response?.data?.message || "Could not delete post");
    }
  }

  function requireAuth(action) {
    if (!user) { navigate("/login"); return false; }
    action();
  }

  return (
    <Card elevation={1}>
      <CardContent sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Avatar sx={{ bgcolor: "primary.main", width: 44, height: 44 }}>
            {post.username?.slice(0, 1).toUpperCase()}
          </Avatar>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2 }}>{post.username}</Typography>
            <Typography variant="caption" color="text.secondary">{relativeTime(post.createdAt)}</Typography>
          </Box>
          {user?.id === post.userId && (
            <>
              <IconButton aria-label="Post actions" onClick={(e) => setAnchorEl(e.currentTarget)}><MoreVertIcon /></IconButton>
              <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
                <MenuItem onClick={() => { setAnchorEl(null); deletePost(); }}>Delete post</MenuItem>
              </Menu>
            </>
          )}
        </Stack>
        {post.text && (
          <Typography sx={{ mt: 1.5, mb: post.image ? 1.5 : 0, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {post.text}
          </Typography>
        )}
        {post.image && (
          <Box component="img" src={post.image} alt="Post attachment"
            sx={{ display: "block", width: "100%", maxHeight: 520, objectFit: "cover", borderRadius: 2, bgcolor: "#EEF1F7" }} />
        )}
      </CardContent>
      <Divider />
      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ px: 1, py: 0.5 }}>
        <IconButton aria-label={isLiked ? "Unlike" : "Like"} onClick={toggleLike} color={isLiked ? "error" : "default"}>
          {isLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
        </IconButton>
        <Button size="small" color="inherit" onClick={() => setLikesOpen(true)}>
          {post.likes?.length || 0}
        </Button>
        <IconButton aria-label="Toggle comments" onClick={() => requireAuth(() => setCommentsOpen((value) => !value))}>
          <ChatBubbleOutlineIcon />
        </IconButton>
        <Typography variant="body2" color="text.secondary">{post.comments?.length || 0}</Typography>
      </Stack>
      {commentsOpen && (
        <CommentSection post={post} onComment={(comments) => onChanged({ ...post, comments })} />
      )}
      <LikesDialog open={likesOpen} likes={post.likes} onClose={() => setLikesOpen(false)} />
      <Snackbar open={Boolean(snackbar)} autoHideDuration={4000} onClose={() => setSnackbar("")}>
        <Alert severity="error" onClose={() => setSnackbar("")} sx={{ width: "100%" }}>{snackbar}</Alert>
      </Snackbar>
    </Card>
  );
}
