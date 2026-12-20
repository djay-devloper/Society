import { Avatar, Dialog, DialogTitle, List, ListItem, ListItemAvatar, ListItemText, Typography } from "@mui/material";

export default function LikesDialog({ open, likes, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Likes</DialogTitle>
      {likes?.length ? (
        <List>
          {likes.map((like) => (
            <ListItem key={like.userId}>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: "primary.main" }}>{like.username?.slice(0, 1).toUpperCase()}</Avatar>
              </ListItemAvatar>
              <ListItemText primary={like.username} />
            </ListItem>
          ))}
        </List>
      ) : <Typography sx={{ px: 3, pb: 3 }} color="text.secondary">No likes yet</Typography>}
    </Dialog>
  );
}
