import { useState } from "react";
import { Alert, Box, Container, IconButton, InputAdornment, Paper, TextField, Typography, Button, CircularProgress } from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.email || !form.password) { setError("Email and password are required"); return; }
    try { await login(form.email, form.password); navigate("/"); }
    catch (err) { setError(err.response?.data?.message || "Login failed"); }
  }

  return (
    <Container maxWidth="xs" sx={{ minHeight: "100vh", display: "grid", placeItems: "center", px: 2 }}>
      <Paper component="form" onSubmit={submit} elevation={3} sx={{ p: 3.5, width: "100%", borderRadius: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: "primary.main", mb: 0.5 }}>Welcome back</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Log in to SocialFeed</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <TextField fullWidth required label="Email" type="email" margin="normal" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <TextField fullWidth required label="Password" type={show ? "text" : "password"} margin="normal" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          InputProps={{ endAdornment: (
            <InputAdornment position="end">
              <IconButton aria-label="Toggle password visibility" onClick={() => setShow((value) => !value)}>
                {show ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ) }} />
        <Button fullWidth type="submit" variant="contained" size="large" disabled={loading} sx={{ mt: 2.5 }}>
          {loading ? <CircularProgress size={22} color="inherit" /> : "Login"}
        </Button>
        <Box sx={{ mt: 2, textAlign: "center" }}>
          <Typography variant="body2">New here? <RouterLink to="/signup">Create an account</RouterLink></Typography>
        </Box>
      </Paper>
    </Container>
  );
}
