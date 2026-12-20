import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import FeedPage from "./pages/FeedPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import { useAuth } from "./context/AuthContext";
import { Box } from "@mui/material";

export default function App() {
  const { user } = useAuth();
  const location = useLocation();
  const hideNav = ["/login", "/signup"].includes(location.pathname);
  return (
    <Box sx={{ pb: hideNav ? 0 : { xs: 8, sm: 0 } }}>
      {!hideNav && <Navbar />}
      <Routes>
        <Route path="/" element={<FeedPage />} />
        <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage />} />
        <Route path="/signup" element={user ? <Navigate to="/" /> : <SignupPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!hideNav && <BottomNav />}
    </Box>
  );
}
