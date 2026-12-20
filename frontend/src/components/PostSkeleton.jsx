import { Card, CardContent, Skeleton, Stack } from "@mui/material";

export default function PostSkeleton() {
  return (
    <Card elevation={1}>
      <CardContent>
        <Stack direction="row" spacing={1.5}>
          <Skeleton variant="circular" width={44} height={44} />
          <Stack sx={{ flexGrow: 1 }}><Skeleton width="40%" /><Skeleton width="25%" /></Stack>
        </Stack>
        <Skeleton sx={{ mt: 2 }} width="90%" /><Skeleton width="65%" />
        <Skeleton sx={{ mt: 2, borderRadius: 2 }} variant="rectangular" height={220} />
      </CardContent>
    </Card>
  );
}
