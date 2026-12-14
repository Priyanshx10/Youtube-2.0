import React, { useEffect, useState } from "react";
import { Box } from "@mui/material";
import { fetchFromAPI } from "../utils/fetchFromAPI";
import { Videos, Sidebar } from ".";

const Feed = () => {
  const [selectedCategory, setSelectedCategory] = useState("New");
  const [videos, setVideos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setVideos(null);
    setError("");
    fetchFromAPI(`search?part=snippet&q=${encodeURIComponent(selectedCategory)}`)
      .then((data) => {
        if (active) setVideos(Array.isArray(data?.items) ? data.items : []);
      })
      .catch(() => {
        if (active) {
          setVideos([]);
          setError("We couldn't load videos right now. Check your connection or API configuration and try again.");
        }
      });
    return () => { active = false; };
  }, [selectedCategory]);

  const retry = () => {
    setVideos(null);
    setError("");
    fetchFromAPI(`search?part=snippet&q=${encodeURIComponent(selectedCategory)}`)
      .then((data) => setVideos(Array.isArray(data?.items) ? data.items : []))
      .catch(() => {
        setVideos([]);
        setError("Still unable to load videos. Please try again in a moment.");
      });
  };

  return (
    <section className="feed-page">
      <div className="feed-intro">
        <div>
          <p className="eyebrow">A BETTER WAY TO FIND SOMETHING TO WATCH</p>
          <h1>Find <span>your next favorite.</span></h1>
          <p className="feed-subtitle">Fresh discoveries, captivating creators and stories worth your time.</p>
        </div>
        <div className="intro-orbit" aria-hidden="true"><span>▶</span></div>
      </div>
      <Sidebar selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} />
      <div className="section-heading">
        <div><p className="eyebrow">CURATED FOR YOU</p><h2>{selectedCategory} <span>videos</span></h2></div>
        <span className="section-note">Fresh things to watch</span>
      </div>
      {error ? <div className="error-panel" role="alert"><strong>Something interrupted your stream</strong><p>{error}</p><button onClick={retry} className="primary-button">Try again</button></div> : <Videos videos={videos} />}
      <Box className="site-footer">© {new Date().getFullYear()} Steamora. Made for the curious.</Box>
    </section>
  );
};

export default Feed;
