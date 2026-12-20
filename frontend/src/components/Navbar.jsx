import { AppBar, Toolbar, Typography, Button, Avatar, Box, Container } from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: "rgba(255,255,255,.96)", color: "text.primary", borderBottom: "1px solid", borderColor: "divider" }}>
      <Container maxWidth="sm" disableGutters>
        <Toolbar sx={{ px: { xs: 2, sm: 1 } }}>
          <Typography component={RouterLink} to="/" variant="h6" sx={{ flexGrow: 1, color: "primary.main", fontWeight: 800, textDecoration: "none" }}>
            SocialFeed
          </Typography>
          {user ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Avatar sx={{ bgcolor: "primary.main", width: 36, height: 36 }}>
                {user.username?.slice(0, 1).toUpperCase()}
              </Avatar>
              <Button size="small" onClick={() => { logout(); navigate("/"); }}>Logout</Button>
            </Box>
          ) : (
            <>
              <Button component={RouterLink} to="/login" sx={{ mr: 0.5 }}>Login</Button>
              <Button component={RouterLink} to="/signup" variant="contained">Signup</Button>
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
