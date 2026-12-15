import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle, Bookmark, BookmarkAdded } from "@mui/icons-material";
import { demoThumbnailUrl, demoChannelTitle, demoVideoTitle } from "../utils/constant";

const SAVED_KEY = "streamora:saved-lessons";
const RECENT_KEY = "streamora:recently-watched";
const readList = (key) => { try { const value = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(value) ? value : []; } catch { return []; } };
const VideoCard = ({ video }) => {
  const snippet = video?.snippet || {};
  const videoId = video?.id?.videoId || (typeof video?.id === "string" ? video.id : "");
  const thumbnail = snippet?.thumbnails?.maxres?.url || snippet?.thumbnails?.high?.url || snippet?.thumbnails?.medium?.url || demoThumbnailUrl;
  const title = snippet?.title || demoVideoTitle;
  const channel = snippet?.channelTitle || demoChannelTitle;
  const channelId = snippet?.channelId;
  const lesson = { id: videoId, title, channel, thumbnail };
  const [isSaved, setIsSaved] = useState(() => readList(SAVED_KEY).some(item => item.id === videoId));

  useEffect(() => {
    const update = () => setIsSaved(readList(SAVED_KEY).some(item => item.id === videoId));
    window.addEventListener("storage", update);
    window.addEventListener("streamora:library-updated", update);
    return () => { window.removeEventListener("storage", update); window.removeEventListener("streamora:library-updated", update); };
  }, [videoId]);

  const openLesson = () => {
    if (!videoId) return;
    const recent = readList(RECENT_KEY).filter(item => item.id !== videoId);
    recent.unshift({ ...lesson, watchedAt: Date.now() });
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, 30)));
    window.dispatchEvent(new Event("streamora:library-updated"));
  };
  const toggleSaved = (event) => {
    event.preventDefault(); event.stopPropagation();
    const saved = readList(SAVED_KEY);
    const next = isSaved ? saved.filter(item => item.id !== videoId) : [{ ...lesson, savedAt: Date.now() }, ...saved];
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    setIsSaved(!isSaved);
    window.dispatchEvent(new Event("streamora:library-updated"));
  };

  return (
    <article className="video-card">
      <div className="video-card-thumb-shell">
        <Link to={videoId ? `/video/${videoId}` : "/"} onClick={openLesson} className="video-thumb-link" aria-label={`Watch ${title}`}>
          <div className="video-thumb-wrap"><img className="video-thumb" src={thumbnail} alt="" loading="lazy" /><span className="thumb-play" aria-hidden="true">▶</span></div>
        </Link>
        <button type="button" className={`video-save-button ${isSaved ? "is-saved" : ""}`} onClick={toggleSaved} aria-label={isSaved ? "Remove saved lesson" : "Save lesson"} title={isSaved ? "Remove from saved lessons" : "Save lesson"}>
          {isSaved ? <BookmarkAdded fontSize="small" /> : <Bookmark fontSize="small" />}
        </button>
      </div>
      <div className="video-card-info">
        <div className="channel-avatar" aria-hidden="true">{channel.trim().charAt(0).toUpperCase()}</div>
        <div className="video-copy">
          <Link to={videoId ? `/video/${videoId}` : "/"} onClick={openLesson} className="video-title">{title}</Link>
          {channelId ? <Link to={`/channel/${channelId}`} className="video-channel">{channel}<CheckCircle /></Link> : <span className="video-channel">{channel}<CheckCircle /></span>}
          {snippet?.publishedAt && <span className="video-date">{new Date(snippet.publishedAt).toLocaleDateString()}</span>}
        </div>
      </div>
    </article>
  );
};
export default VideoCard;
