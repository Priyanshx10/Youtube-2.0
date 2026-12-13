import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Typography, Alert } from "@mui/material";
import { fetchFromAPI } from "../utils/fetchFromAPI";
import { Videos } from ".";

const SearchFeed = () => {
  const { searchTerm = "" } = useParams();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    fetchFromAPI(`search?part=snippet&q=${encodeURIComponent(searchTerm)}&type=video`)
      .then((data) => { if (active) setVideos(Array.isArray(data?.items) ? data.items : []); })
      .catch((err) => { if (active) setError(err.message || "Search failed."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [searchTerm]);

  return <Box p={{ xs: 2, md: 3 }} minHeight="80vh">
    <Typography variant="h4" color="white" fontWeight="bold" mb={3}>Search results for <span style={{ color: "#a99aff" }}>{decodeURIComponent(searchTerm)}</span></Typography>
    {error ? <Alert severity="error">{error}</Alert> : <Videos videos={videos} loading={loading} />}
  </Box>;
};
export default SearchFeed;
