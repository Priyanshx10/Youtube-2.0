import React from "react";
import { CheckCircle } from "@mui/icons-material";
import { Link } from "react-router-dom";
import { demoProfilePicture } from "../utils/constant";

const ChannelCard = ({ channelDetail, marginTop }) => {
  const channelId = channelDetail?.id?.channelId || channelDetail?.id;
  const snippet = channelDetail?.snippet || {};
  const title = snippet?.title || "Creator";
  const image = snippet?.thumbnails?.high?.url || snippet?.thumbnails?.default?.url || demoProfilePicture;

  return (
    <article className="channel-card" style={{ marginTop }}>
      <Link to={channelId ? `/channel/${channelId}` : "/"} className="channel-card-link">
        <img src={image} alt="" className="channel-avatar-large" loading="lazy" />
        <h3>{title} <CheckCircle /></h3>
        {channelDetail?.statistics?.subscriberCount && <p>{Number(channelDetail.statistics.subscriberCount).toLocaleString()} subscribers</p>}
        <span className="channel-view-link">View channel <span aria-hidden="true">↗</span></span>
      </Link>
    </article>
  );
};

export default ChannelCard;
