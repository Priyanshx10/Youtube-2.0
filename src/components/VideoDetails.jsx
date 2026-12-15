import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactPlayer from "react-player";
import { Typography, Box, Stack, Button } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { Videos, Loader, LearningStudio } from "./";
import { fetchFromAPI } from "../utils/fetchFromAPI";

const VideoDetail = () => {
  const [videoDetail, setVideoDetail] = useState(null);
  const [videos, setVideos] = useState(null);
  const [embedBlocked, setEmbedBlocked] = useState(false);
  const playerRef = useRef(null);
  const { id } = useParams();

  useEffect(() => {
    setEmbedBlocked(false);
    fetchFromAPI(`videos?part=snippet,statistics&id=${id}`).then((data) => setVideoDetail(data.items[0]));
    fetchFromAPI(`search?part=snippet&relatedToVideoId=${id}&type=video`).then((data) => setVideos(data.items));
  }, [id]);

  if (!videoDetail?.snippet) return <Loader />;

  const { snippet: { title, channelId, channelTitle }, statistics = {} } = videoDetail;
  const youtubeUrl = `https://www.youtube.com/watch?v=${id}`;

  return (
    <Box minHeight="95vh" className="video-learning-page">
      <Stack direction={{ xs: "column", lg: "row" }} gap={2} sx={{ p: { xs: 1, md: 2 } }}>
        <Box flex={1} minWidth={0}>
          <Box sx={{ width: "100%" }}>
            {embedBlocked ? (
              <Box className="embed-fallback">
                <Typography variant="h6" fontWeight={800}>This video can’t be embedded</Typography>
                <Typography color="text.secondary" sx={{ my: 1 }}>The content owner has restricted playback on external websites. Your notes remain available below.</Typography>
                <Button href={youtubeUrl} target="_blank" rel="noreferrer" variant="contained" endIcon={<OpenInNewIcon />}>Watch on YouTube</Button>
              </Box>
            ) : (
              <ReactPlayer
                ref={playerRef}
                url={youtubeUrl}
                className="react-player"
                controls
                width="100%"
                height="auto"
                onError={() => setEmbedBlocked(true)}
                config={{ youtube: { playerVars: { origin: window.location.origin } } }}
              />
            )}
            <Typography color="#fff" variant="h5" fontWeight="bold" p={2}>{title}</Typography>
            <Stack direction="row" justifyContent="space-between" sx={{ color: "#fff" }} py={1} px={2} flexWrap="wrap" gap={1}>
              <Link to={`/channel/${channelId}`}>
                <Typography variant="subtitle1" color="#fff">{channelTitle}<CheckCircleIcon sx={{ fontSize: "12px", color: "gray", ml: "5px" }} /></Typography>
              </Link>
              <Stack direction="row" gap="20px" alignItems="center">
                <Typography variant="body2" sx={{ opacity: 0.7 }}>{Number(statistics.viewCount || 0).toLocaleString()} views</Typography>
                <Typography variant="body2" sx={{ opacity: 0.7 }}>{Number(statistics.likeCount || 0).toLocaleString()} likes</Typography>
              </Stack>
            </Stack>
            <LearningStudio videoId={id} videoTitle={title} channelTitle={channelTitle} playerRef={playerRef} />
          </Box>
        </Box>
        <Box className="related-videos" px={{ xs: 0, lg: 1 }} py={1} justifyContent="center" alignItems="center">
          <Videos videos={videos} direction="column" />
        </Box>
      </Stack>
    </Box>
  );
};

export default VideoDetail;
