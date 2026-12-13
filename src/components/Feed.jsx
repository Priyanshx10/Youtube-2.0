import React, { useEffect, useState } from "react";
import { Box, Stack, Typography, Alert, Button } from "@mui/material";
import { fetchFromAPI } from "../utils/fetchFromAPI";
import { Videos, Sidebar } from ".";

const Feed = () => {
  const [selectedCategory, setSelectedCategory] = useState("New");
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    fetchFromAPI(`search?part=snippet&q=${encodeURIComponent(selectedCategory)}&type=video`)
      .then((data) => {
        if (active) setVideos(Array.isArray(data?.items) ? data.items : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load videos.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCategory, retry]);

  return (
    <Stack sx={{ flexDirection: { xs: "column", md: "row" }, minHeight: "90vh" }}>
      <Box sx={{ height: { xs: "auto", md: "92vh" }, borderRight: "1px solid #252525", px: { xs: 0, md: 2 } }}>
        <Sidebar selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} />
        <Typography className="copyright" variant="body2" sx={{ mt: 1.5, color: "#777" }}>
          © {new Date().getFullYear()} Steamora
        </Typography>
      </Box>
      <Box p={{ xs: 2, md: 3 }} sx={{ overflowY: "auto", flex: 2 }}>
        <Typography variant="h4" fontWeight="bold" mb={2} sx={{ color: "white" }}>
          {selectedCategory} <span style={{ color: "#9b8cff" }}>videos</span>
        </Typography>
        {error ? (
          <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => setRetry((value) => value + 1)}>Retry</Button>}>
            {error}
          </Alert>
        ) : (
          <Videos videos={videos} loading={loading} />
        )}
      </Box>
    </Stack>
  );
};

export default Feed;
