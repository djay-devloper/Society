import { BottomNavigation, BottomNavigationAction, Paper } from "@mui/material";
import FeedIcon from "@mui/icons-material/Feed";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import { useState } from "react";

export default function BottomNav() {
  const [value, setValue] = useState(0);
  function navigate(next) {
    setValue(next);
    const event = next === 1 ? "socialfeed:create" : next === 2 ? "socialfeed:mine" : "socialfeed:all";
    window.dispatchEvent(new CustomEvent(event));
  }
  return (
    <Paper elevation={8} sx={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 1200, display: { xs: "block", sm: "none" } }}>
      <BottomNavigation showLabels value={value} onChange={(_e, next) => navigate(next)}>
        <BottomNavigationAction label="Feed" icon={<FeedIcon />} />
        <BottomNavigationAction label="Create" icon={<AddCircleOutlineIcon />} />
        <BottomNavigationAction label="My Posts" icon={<PersonOutlineIcon />} />
      </BottomNavigation>
    </Paper>
  );
}
