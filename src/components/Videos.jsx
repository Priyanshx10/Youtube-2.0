import React from "react";
import { Box } from "@mui/material";
import { ChannelCard, Loader, VideoCard } from "./";

const Videos = ({ videos, direction }) => {
  if (videos === null || videos === undefined) return <Loader />;
  if (!videos.length) return (
    <div className="empty-state">
      <div className="empty-state-icon">⌕</div>
      <h2>No videos found</h2>
      <p>No matching videos were returned for this topic. Try a broader search, or choose another subject.</p>
    </div>
  );

  return (
    <Box className={direction === "column" ? "videos-grid videos-grid-list" : "videos-grid"}>
      {videos.map((item, idx) => {
        const isVideo = Boolean(item?.id?.videoId || (typeof item?.id === "string" && item.id));
        const isChannel = Boolean(item?.id?.channelId);
        if (!isVideo && !isChannel) return null;
        return <div key={item?.id?.videoId || item?.id?.channelId || item?.id || idx} className="video-grid-item">
          {isVideo ? <VideoCard video={item} /> : <ChannelCard channelDetail={item} />}
        </div>;
      })}
    </Box>
  );
};

export default Videos;
