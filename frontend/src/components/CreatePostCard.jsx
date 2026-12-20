import { useRef, useState } from "react";
import { Alert, Button, Card, CardContent, IconButton, Stack, TextField, CircularProgress, Box } from "@mui/material";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import CloseIcon from "@mui/icons-material/Close";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function CreatePostCard({ onCreated }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const inputRef = useRef();
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function compressImage(selected) {
    if (selected.size <= 1024 * 1024) return selected;
    const bitmap = await createImageBitmap(selected);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    return blob ? new File([blob], selected.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" }) : selected;
  }

  async function handleFile(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    setError("");
    try {
      const compressed = await compressImage(selected);
      setFile(compressed);
      setPreview(URL.createObjectURL(compressed));
    } catch {
      setError("Could not process that image");
    }
  }

  async function submit() {
    if (!user) { navigate("/login"); return; }
    if (!text.trim() && !file) return;
    setLoading(true);
    setError("");
    try {
      let data;
      if (file) {
        const form = new FormData();
        form.append("text", text.trim());
        form.append("image", file);
        ({ data } = await api.post("/posts", form));
      } else {
        ({ data } = await api.post("/posts", { text: text.trim() }));
      }
      onCreated(data);
      setText("");
      setFile(null);
      if (preview) URL.revokeObjectURL(preview);
      setPreview("");
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      setError(err.response?.data?.message || "Could not create post");
    } finally { setLoading(false); }
  }

  return (
    <Card elevation={1}>
      <CardContent>
        {error && <Alert severity="error" sx={{ mb: 1.5 }}>{error}</Alert>}
        <TextField
          fullWidth multiline minRows={2} placeholder="What's on your mind?"
          value={text} onChange={(event) => setText(event.target.value)}
          inputProps={{ maxLength: 1000 }}
          sx={{ "& .MuiOutlinedInput-root": { bgcolor: "#FAFBFE" } }}
        />
        {preview && (
          <Box sx={{ position: "relative", mt: 1.5 }}>
            <Box component="img" src={preview} alt="Post preview" sx={{ width: "100%", maxHeight: 360, objectFit: "cover", borderRadius: 2 }} />
            <IconButton aria-label="Remove image" onClick={() => { setFile(null); URL.revokeObjectURL(preview); setPreview(""); }}
              sx={{ position: "absolute", top: 8, right: 8, bgcolor: "rgba(15,23,42,.72)", color: "white", "&:hover": { bgcolor: "rgba(15,23,42,.9)" } }}>
              <CloseIcon />
            </IconButton>
          </Box>
        )}
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1.5 }}>
          <Button startIcon={<PhotoCameraIcon />} onClick={() => inputRef.current?.click()}>
            Add Photo
          </Button>
          <input ref={inputRef} hidden type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFile} />
          <Button variant="contained" disabled={(!text.trim() && !file) || loading} onClick={submit}>
            {loading ? <CircularProgress size={20} color="inherit" /> : "Post"}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
