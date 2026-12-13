import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Alert, Avatar, Box, CircularProgress, Typography } from "@mui/material";
import { fetchFromAPI } from "../utils/fetchFromAPI";
import { Videos } from ".";

const ChannelDetail = () => {
  const { id } = useParams();
  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      fetchFromAPI(`channels?id=${encodeURIComponent(id)}&part=snippet,statistics`),
      fetchFromAPI(`search?part=snippet&channelId=${encodeURIComponent(id)}&order=date&type=video`)
    ]).then(([details, feed]) => {
      if (active) {
        setChannel(details?.items?.[0] || null);
        setVideos(Array.isArray(feed?.items) ? feed.items : []);
      }
    }).catch((err) => {
      if (active) setError(err.message || "Unable to load channel.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [id]);

  if (loading) return <Box minHeight="70vh" display="grid" sx={{ placeItems: "center" }}><CircularProgress sx={{ color: "#a99aff" }} /></Box>;
  if (error) return <Box p={3}><Alert severity="error">{error}</Alert></Box>;
  if (!channel) return <Box p={3}><Typography color="white">Channel details are unavailable.</Typography></Box>;

  return <Box p={{ xs: 2, md: 3 }}>
    <Box display="flex" alignItems="center" gap={2} mb={4}>
      <Avatar src={channel.snippet?.thumbnails?.high?.url} sx={{ width: 88, height: 88 }} />
      <Box>
        <Typography variant="h4" color="white" fontWeight="bold">{channel.snippet?.title || "Channel"}</Typography>
        <Typography color="#aaa">{Number(channel.statistics?.subscriberCount || 0).toLocaleString()} subscribers</Typography>
      </Box>
    </Box>
    <Typography variant="h5" color="white" mb={2}>Latest videos</Typography>
    <Videos videos={videos} />
  </Box>;
};
export default ChannelDetail;
