import React from "react";
import { Stack, Box, Typography, CircularProgress } from "@mui/material";
import { ChannelCard, VideoCard } from "./";

const Videos = ({ videos = [], direction, loading = false }) => {
  if (loading) return <Box sx={{ display: "grid", placeItems: "center", minHeight: 220 }}><CircularProgress sx={{ color: "#9b8cff" }} /></Box>;
  if (!Array.isArray(videos) || videos.length === 0) {
    return <Typography sx={{ color: "#aaa", py: 5 }}>No videos found. Try another category or search.</Typography>;
  }
  return (
    <Stack direction={direction || "row"} flexWrap="wrap" justifyContent="start" alignItems="start" gap={2}>
      {videos.map((item, idx) => {
        if (item?.id?.videoId) return <Box key={item.id.videoId}><VideoCard video={item} /></Box>;
        if (item?.id?.channelId) return <Box key={item.id.channelId}><ChannelCard channelDetail={item} /></Box>;
        return null;
      })}
    </Stack>
  );
};

export default Videos;
