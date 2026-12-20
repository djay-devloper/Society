import { createTheme } from "@mui/material/styles";

export default createTheme({
  palette: {
    primary: { main: "#4F46E5" },
    secondary: { main: "#0EA5E9" },
    background: { default: "#F5F7FB", paper: "#FFFFFF" }
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    button: { textTransform: "none", fontWeight: 700 }
  },
  components: {
    MuiCard: { styleOverrides: { root: { borderRadius: 16 } } },
    MuiButton: { styleOverrides: { root: { borderRadius: 10 } } }
  }
});
