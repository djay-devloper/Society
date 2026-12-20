import { useCallback, useEffect, useRef, useState } from "react";
import { Box, Button, CircularProgress, Container, Stack, Tab, Tabs, Typography } from "@mui/material";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import CreatePostCard from "../components/CreatePostCard";
import PostCard from "../components/PostCard";
import PostSkeleton from "../components/PostSkeleton";

export default function FeedPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState("all");
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ totalPosts: 0, totalPages: 0, hasMore: false });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const composerRef = useRef();

  const loadPage = useCallback(async (nextPage, reset = false) => {
    if (reset) setLoading(true); else setLoadingMore(true);
    try {
      const { data } = await api.get("/posts", { params: { page: nextPage, limit: 10, filter } });
      setPosts((current) => reset ? data.posts : [...current, ...data.posts.filter((post) => !current.some((item) => item._id === post._id))]);
      setPage(data.page);
      setMeta({ totalPosts: data.totalPosts, totalPages: data.totalPages, hasMore: data.hasMore });
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filter]);

  useEffect(() => {
    setPosts([]);
    loadPage(1, true);
  }, [loadPage]);

  useEffect(() => {
    function all() { setFilter("all"); }
    function mine() { if (user) setFilter("mine"); }
    function create() { composerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }
    window.addEventListener("socialfeed:all", all);
    window.addEventListener("socialfeed:mine", mine);
    window.addEventListener("socialfeed:create", create);
    return () => {
      window.removeEventListener("socialfeed:all", all);
      window.removeEventListener("socialfeed:mine", mine);
      window.removeEventListener("socialfeed:create", create);
    };
  }, [user]);

  function changePost(updated) {
    setPosts((current) => current.map((post) => post._id === updated._id ? updated : post));
  }

  return (
    <Container maxWidth="sm" sx={{ px: { xs: 1.25, sm: 2 }, py: 2.5 }}>
      <Tabs value={filter === "mine" ? 1 : 0} onChange={(_e, value) => setFilter(value === 1 ? "mine" : "all")}
        sx={{ mb: 2, bgcolor: "background.paper", borderRadius: 3, boxShadow: "0 2px 10px rgba(15,23,42,.04)" }}>
        <Tab label="All Posts" value={0} />
        {user && <Tab label="My Posts" value={1} />}
      </Tabs>
      <Box ref={composerRef} sx={{ mb: 2 }}>
        <CreatePostCard onCreated={(post) => setPosts((current) => [post, ...current.filter((item) => item._id !== post._id)])} />
      </Box>
      <Stack spacing={2}>
        {loading ? (
          <><PostSkeleton /><PostSkeleton /></>
        ) : posts.length ? (
          posts.map((post) => (
            <PostCard key={post._id} post={post}
              onChanged={changePost}
              onDeleted={(id) => setPosts((current) => current.filter((post) => post._id !== id))} />
          ))
        ) : (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <Typography variant="h6">No posts yet</Typography>
            <Typography color="text.secondary">Be the first to share something.</Typography>
          </Box>
        )}
        {!loading && posts.length > 0 && (
          <Stack alignItems="center" spacing={1} sx={{ py: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Page {page} of {Math.max(meta.totalPages, 1)} · {meta.totalPosts} posts
            </Typography>
            {meta.hasMore && (
              <Button variant="outlined" disabled={loadingMore} onClick={() => loadPage(page + 1)} sx={{ minWidth: 180 }}>
                {loadingMore ? <CircularProgress size={20} /> : "Load More Posts"}
              </Button>
            )}
          </Stack>
        )}
      </Stack>
    </Container>
  );
}
