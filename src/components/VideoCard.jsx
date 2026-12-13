import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle } from "@mui/icons-material";
import { demoThumbnailUrl, demoChannelUrl, demoChannelTitle, demoVideoTitle } from "../utils/constant";

const VideoCard = ({ video }) => {
  const snippet = video?.snippet || {};
  const videoId = video?.id?.videoId || (typeof video?.id === "string" ? video.id : "");
  const thumbnail = snippet?.thumbnails?.maxres?.url || snippet?.thumbnails?.high?.url || snippet?.thumbnails?.medium?.url || demoThumbnailUrl;
  const title = snippet?.title || demoVideoTitle;
  const channel = snippet?.channelTitle || demoChannelTitle;
  const channelId = snippet?.channelId;

  return (
    <article className="video-card">
      <Link to={videoId ? `/video/${videoId}` : "/"} className="video-thumb-link" aria-label={`Watch ${title}`}>
        <div className="video-thumb-wrap">
          <img className="video-thumb" src={thumbnail} alt="" loading="lazy" />
          <span className="thumb-play" aria-hidden="true">▶</span>
        </div>
      </Link>
      <div className="video-card-info">
        <div className="channel-avatar" aria-hidden="true">{channel.trim().charAt(0).toUpperCase()}</div>
        <div className="video-copy">
          <Link to={videoId ? `/video/${videoId}` : "/"} className="video-title">{title}</Link>
          {channelId ? <Link to={`/channel/${channelId}`} className="video-channel">{channel}<CheckCircle /></Link> : <span className="video-channel">{channel}<CheckCircle /></span>}
          {snippet?.publishedAt && <span className="video-date">{new Date(snippet.publishedAt).toLocaleDateString()}</span>}
        </div>
      </div>
    </article>
  );
};

export default VideoCard;
