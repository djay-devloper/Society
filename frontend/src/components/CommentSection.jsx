import { useState } from "react";
import { Avatar, Box, CircularProgress, IconButton, Stack, TextField, Typography } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import api from "../api/axios";

export function relativeTime(value) {
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Date(value).toLocaleDateString();
}

export default function CommentSection({ post, onComment }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/comment`, { text: text.trim() });
      onComment(data.comments);
      setText("");
    } finally { setLoading(false); }
  }

  return (
    <Box sx={{ px: 2, pb: 2 }}>
      <Stack spacing={1.5}>
        {[...(post.comments || [])].reverse().map((comment, index) => (
          <Stack key={comment._id || index} direction="row" spacing={1}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: "secondary.main", fontSize: 13 }}>
              {comment.username?.slice(0, 1).toUpperCase()}
            </Avatar>
            <Box sx={{ bgcolor: "#F3F5FA", px: 1.5, py: 1, borderRadius: 2, minWidth: 0 }}>
              <Stack direction="row" spacing={1} alignItems="baseline">
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{comment.username}</Typography>
                <Typography variant="caption" color="text.secondary">{relativeTime(comment.createdAt)}</Typography>
              </Stack>
              <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{comment.text}</Typography>
            </Box>
          </Stack>
        ))}
      </Stack>
      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
        <TextField fullWidth size="small" placeholder="Write a comment…" value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
        <IconButton color="primary" aria-label="Send comment" disabled={!text.trim() || loading} onClick={send}>
          {loading ? <CircularProgress size={20} /> : <SendIcon />}
        </IconButton>
      </Stack>
    </Box>
  );
}
