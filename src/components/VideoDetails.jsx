import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactPlayer from "react-player";
import { fetchFromAPI, getVideoApiErrorMessage } from "../utils/fetchFromAPI";
import { Videos, Loader, LearningStudio } from "./";

const COMPLETED_KEY = "streamora:completed-lessons";
const readCompleted = () => { try { const value = JSON.parse(localStorage.getItem(COMPLETED_KEY) || "[]"); return Array.isArray(value) ? value : []; } catch { return []; } };
const VideoDetails = () => {
  const [videoDetail, setVideoDetail] = useState(null);
  const [videos, setVideos] = useState(null);
  const [error, setError] = useState("");
  const [embedBlocked, setEmbedBlocked] = useState(false);
  const [isCompleted, setIsCompleted] = useState(() => readCompleted().some(item => item.id === window.location.pathname.split("/").pop()));
  const playerRef = useRef(null);
  const { id } = useParams();

  useEffect(() => {
    let active = true;
    setVideoDetail(null); setVideos(null); setError(""); setEmbedBlocked(false);
    setIsCompleted(readCompleted().some(item => item.id === id));
    Promise.all([
      fetchFromAPI(`videos?part=snippet,statistics&id=${encodeURIComponent(id)}`),
      fetchFromAPI(`search?part=snippet&relatedToVideoId=${encodeURIComponent(id)}&type=video`)
    ]).then(([detail, related]) => {
      if (active) {
        const loadedVideo = detail?.items?.[0];
        if (loadedVideo?.snippet) {
          const recent = (() => { try { const value = JSON.parse(localStorage.getItem("streamora:recently-watched") || "[]"); return Array.isArray(value) ? value : []; } catch { return []; } })();
          const lesson = { id, title: loadedVideo.snippet.title || "Video lesson", channel: loadedVideo.snippet.channelTitle || "Creator", thumbnail: loadedVideo.snippet.thumbnails?.high?.url || loadedVideo.snippet.thumbnails?.medium?.url || "", watchedAt: Date.now() };
          localStorage.setItem("streamora:recently-watched", JSON.stringify([lesson, ...recent.filter(item => item.id !== id)].slice(0, 30)));
          window.dispatchEvent(new Event("streamora:library-updated"));
        }
        setVideoDetail(loadedVideo || null);
        setVideos(Array.isArray(related?.items) ? related.items : []);
      }
    }).catch((requestError) => { if (active) setError(getVideoApiErrorMessage(requestError, "This video couldn't be loaded. Please try again later.")); });
    return () => { active = false; };
  }, [id]);

  const toggleCompleted = () => {
    const current = readCompleted();
    const next = isCompleted ? current.filter(item => item.id !== id) : [{ id, title: videoDetail?.snippet?.title || "Completed lesson", completedAt: Date.now() }, ...current];
    localStorage.setItem(COMPLETED_KEY, JSON.stringify(next));
    setIsCompleted(!isCompleted);
    window.dispatchEvent(new Event("streamora:library-updated"));
  };

  if (error) return <div className="error-panel content-page" role="alert"><strong>Playback unavailable</strong><p>{error}</p><Link to="/" className="primary-link">Back to learning dashboard</Link></div>;
  if (!videoDetail?.snippet) return <Loader />;

  const { snippet = {}, statistics = {} } = videoDetail;
  const { title = "Untitled video", channelId, channelTitle = "Creator" } = snippet;
  const views = Number(statistics.viewCount || 0).toLocaleString();
  const likes = Number(statistics.likeCount || 0).toLocaleString();
  const youtubeUrl = `https://www.youtube.com/watch?v=${id}`;

  return (
    <section className="watch-layout content-page">
      <div className="watch-main">
        <div className="player-frame">
          {embedBlocked ? <div className="embed-fallback"><strong>This video can’t be embedded</strong><p>The content owner has restricted playback on external websites. Your notes remain available below.</p><a className="primary-link" href={youtubeUrl} target="_blank" rel="noreferrer">Watch on YouTube ↗</a></div> : <ReactPlayer ref={playerRef} url={youtubeUrl} className="react-player" controls width="100%" height="100%" onError={() => setEmbedBlocked(true)} config={{ youtube: { playerVars: { origin: window.location.origin } } }} />}
        </div>
        <h1 className="watch-title">{title}</h1>
        <div className="watch-meta">
          {channelId ? <Link to={`/channel/${channelId}`} className="watch-channel">{channelTitle} <span>✓</span></Link> : <span className="watch-channel">{channelTitle}</span>}
          <div className="watch-stats"><span>{views} views</span><span>{likes} likes</span></div>
        </div>
        <div className="lesson-completion-row"><div><strong>Learning checkpoint</strong><span>Mark this lesson complete when you're done.</span></div><button type="button" className={isCompleted ? "completion-button completed" : "completion-button"} onClick={toggleCompleted}>{isCompleted ? "✓ Completed" : "Mark complete"}</button></div>
      </div>
      <aside className="watch-notes-sidebar">
        <div className="section-heading"><div><p className="eyebrow">YOUR LEARNING SPACE</p><h2>Lesson notes</h2></div></div>
        <LearningStudio videoId={id} videoTitle={title} channelTitle={channelTitle} playerRef={playerRef} />
      </aside>
      <section className="related-videos watch-related-full">
        <div className="section-heading"><div><p className="eyebrow">KEEP EXPLORING</p><h2>Recommended videos</h2></div></div>
        <Videos videos={videos} />
      </section>
    </section>
  );
};
export default VideoDetails;
