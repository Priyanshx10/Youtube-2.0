import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box } from "@mui/material";
import { Videos, ChannelCard } from "./";
import { fetchFromAPI, getVideoApiErrorMessage } from "../utils/fetchFromAPI";

const ChannelDetail = () => {
  const [channelDetail, setChannelDetail] = useState(null);
  const [videos, setVideos] = useState(null);
  const [error, setError] = useState("");
  const { id } = useParams();

  useEffect(() => {
    let active = true;
    setChannelDetail(null); setVideos(null); setError("");
    const load = async () => {
      try {
        const data = await fetchFromAPI(`channels?part=snippet&id=${encodeURIComponent(id)}`);
        const channel = data?.items?.[0] || null;
        const videosData = await fetchFromAPI(`search?channelId=${encodeURIComponent(id)}&part=snippet%2Cid&order=date`);
        if (active) { setChannelDetail(channel); setVideos(Array.isArray(videosData?.items) ? videosData.items : []); }
      } catch (requestError) {
        if (active) { setError(getVideoApiErrorMessage(requestError, "We couldn't load this creator right now.")); setVideos([]); }
      }
    };
    load();
    return () => { active = false; };
  }, [id]);

  return (
    <Box className="content-page channel-page">
      <div className="channel-banner"><span>CREATOR SPOTLIGHT</span><div className="banner-glow" /></div>
      {channelDetail && <ChannelCard channelDetail={channelDetail} />}
      <div className="section-heading"><div><p className="eyebrow">THE LATEST</p><h2>From this <span>creator</span></h2></div></div>
      {error ? <div className="error-panel">{error}</div> : <Videos videos={videos} />}
    </Box>
  );
};

export default ChannelDetail;
