import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import ReactPlayer from "react-player";
import { Alert, Box, CircularProgress, Stack, Typography } from "@mui/material";
import { fetchFromAPI } from "../utils/fetchFromAPI";

const VideoDetails = () => {
  const { id } = useParams();
  const [video, setVideo] = useState(null);
  const [related, setRelated] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      fetchFromAPI(`videos?id=${encodeURIComponent(id)}&part=snippet,statistics,contentDetails`),
      fetchFromAPI(`search?part=snippet&q=${encodeURIComponent(id)}&type=video`)
    ]).then(([details, suggestions]) => {
      if (active) {
        setVideo(details?.items?.[0] || null);
        setRelated(Array.isArray(suggestions?.items) ? suggestions.items : []);
      }
    }).catch((err) => {
      if (active) setError(err.message || "Unable to load this video.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [id]);

  if (loading) return <Box minHeight="70vh" display="grid" sx={{ placeItems: "center" }}><CircularProgress sx={{ color: "#a99aff" }} /></Box>;
  if (error) return <Box p={3}><Alert severity="error">{error}</Alert></Box>;
  if (!video) return <Box p={3}><Typography color="white">Video details are unavailable.</Typography></Box>;

  const snippet = video.snippet || {};
  return <Stack direction={{ xs: "column", lg: "row" }} gap={3} p={{ xs: 2, md: 3 }}>
    <Box flex={3} minWidth={0}>
      <Box sx={{ aspectRatio: "16 / 9", background: "#000", borderRadius: 2, overflow: "hidden" }}>
        <ReactPlayer url={`https://www.youtube.com/watch?v=${id}`} controls width="100%" height="100%" />
      </Box>
      <Typography variant="h5" color="white" fontWeight="bold" mt={2}>{snippet.title}</Typography>
      <Typography color="#aaa" mt={1}>{snippet.channelTitle}</Typography>
      <Typography color="#bbb" mt={2} sx={{ whiteSpace: "pre-wrap" }}>{snippet.description}</Typography>
    </Box>
    <Box flex={1} minWidth={260}>
      <Typography color="white" variant="h6" mb={2}>More videos</Typography>
      {related.map((item) => {
        const videoId = item.id?.videoId || item.id;
        return <Box key={videoId} mb={2}>
          <Link to={`/video/${videoId}`} style={{ color: "white" }}>
            <img src={item.snippet?.thumbnails?.medium?.url} alt="" loading="lazy" style={{ width: "100%", borderRadius: 8 }} />
            <Typography color="white" fontWeight={600}>{item.snippet?.title}</Typography>
            <Typography color="#999" variant="body2">{item.snippet?.channelTitle}</Typography>
          </Link>
        </Box>;
      })}
    </Box>
  </Stack>;
};
export default VideoDetails;
