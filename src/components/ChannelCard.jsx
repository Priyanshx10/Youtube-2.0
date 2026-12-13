import React from "react";
import { Link } from "react-router-dom";
import { Avatar, Box, Card, Typography } from "@mui/material";

const ChannelCard = ({ channelDetail }) => {
  const id = channelDetail?.id?.channelId || channelDetail?.id;
  const snippet = channelDetail?.snippet || {};
  return <Card sx={{ width: { xs: "100%", sm: 300 }, p: 3, textAlign: "center", background: "#171717", color: "white", borderRadius: 3 }}>
    <Link to={`/channel/${id}`} style={{ color: "inherit" }}>
      <Avatar src={snippet.thumbnails?.high?.url || snippet.thumbnails?.default?.url} sx={{ width: 112, height: 112, mx: "auto", mb: 2 }} />
      <Typography fontWeight="bold">{snippet.title || "Channel"}</Typography>
      <Typography variant="body2" color="#aaa">{snippet.customUrl || "Creator channel"}</Typography>
    </Link>
  </Card>;
};
export default ChannelCard;
