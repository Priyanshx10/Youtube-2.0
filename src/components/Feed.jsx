import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchFromAPI, getVideoApiErrorMessage } from "../utils/fetchFromAPI";
import { categories } from "../utils/constant";
import { Videos, Sidebar } from ".";

const RECENT_KEY = "streamora:recently-watched";
const SAVED_KEY = "streamora:saved-lessons";
const COMPLETED_KEY = "streamora:completed-lessons";
const readList = (key) => {
  try { const value = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(value) ? value : []; }
  catch { return []; }
};
const getNotes = () => {
  const notes = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key?.startsWith("streamora:learning-notes:")) continue;
    const html = localStorage.getItem(key) || "";
    const text = html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
    if (text) notes.push({ id: key.split(":").pop(), text, words: text.split(" ").length });
  }
  return notes.sort((a, b) => (readList(RECENT_KEY).find(x => x.id === b.id)?.watchedAt || 0) - (readList(RECENT_KEY).find(x => x.id === a.id)?.watchedAt || 0));
};

const Dashboard = ({ recent, saved, notes, completed, onRefresh }) => {
  const totalTracked = new Set([...recent.map(x => x.id), ...saved.map(x => x.id), ...notes.map(x => x.id)]).size;
  const progress = totalTracked ? Math.min(100, Math.round((completed.length / totalTracked) * 100)) : 0;
  return (
    <section className="learning-dashboard">
      <div className="dashboard-welcome">
        <div className="dashboard-welcome-copy">
          <p className="eyebrow">YOUR PERSONAL LEARNING SPACE</p>
          <h1>Make every minute <span>count.</span></h1>
          <p>Your videos, notes, and learning momentum — all in one place.</p>
          <a href="#discover-lessons" className="dashboard-primary-link">Explore lessons <span>↗</span></a>
        </div>
        <div className="dashboard-orbit" aria-hidden="true"><span>✦</span><i /><b /></div>
        <div className="dashboard-welcome-glow" />
      </div>

      <div className="learning-stat-grid">
        <article className="learning-stat-card"><span className="learning-stat-icon">▶</span><div><strong>{recent.length}</strong><span>Recently watched</span></div></article>
        <article className="learning-stat-card"><span className="learning-stat-icon">▣</span><div><strong>{saved.length}</strong><span>Saved lessons</span></div></article>
        <article className="learning-stat-card"><span className="learning-stat-icon">✎</span><div><strong>{notes.length}</strong><span>Lessons with notes</span></div></article>
        <article className="learning-stat-card"><span className="learning-stat-icon">✓</span><div><strong>{completed.length}</strong><span>Completed lessons</span></div></article>
      </div>

      <div className="learning-dashboard-grid">
        <section className="dashboard-panel progress-panel">
          <div className="dashboard-panel-heading"><div><p className="eyebrow">YOUR MOMENTUM</p><h2>Learning progress</h2></div><span className="progress-percent">{progress}%</span></div>
          <div className="progress-track"><span style={{ width: progress + "%" }} /></div>
          <p className="dashboard-muted">{completed.length} completed out of {totalTracked} lessons you've interacted with.</p>
          <div className="progress-foot"><span>Keep showing up.</span><strong>{completed.length ? "Great work!" : "Your journey starts here"}</strong></div>
        </section>
        <section className="dashboard-panel notes-preview-panel">
          <div className="dashboard-panel-heading"><div><p className="eyebrow">YOUR KNOWLEDGE BASE</p><h2>Notes library</h2></div><span className="notes-count">{notes.length} notes</span></div>
          {notes.length ? <div className="notes-preview-list">{notes.slice(0,3).map(note => <Link to={`/video/${note.id}`} className="notes-preview-item" key={note.id}><span className="notes-file-icon">✎</span><span><strong>{note.text.slice(0,68)}{note.text.length > 68 ? "…" : ""}</strong><small>{note.words} words · Open lesson notes</small></span><b>↗</b></Link>)}</div> : <div className="dashboard-empty-inline">Your lesson notes will appear here after you write them in Learning Studio.</div>}
        </section>
      </div>

      <section className="dashboard-section">
        <div className="dashboard-section-heading"><div><p className="eyebrow">PICK UP WHERE YOU LEFT OFF</p><h2>Recently watched</h2></div><span>{recent.length} lessons</span></div>
        {recent.length ? <div className="learning-lesson-row">{recent.slice(0,4).map(item => <Link to={`/video/${item.id}`} className="learning-lesson-card" key={item.id}><img src={item.thumbnail} alt="" /><span className="lesson-card-play">▶</span><strong>{item.title}</strong><small>{item.channel || "Video lesson"}</small></Link>)}</div> : <div className="dashboard-empty">Start a lesson and it will be waiting for you here next time.</div>}
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading"><div><p className="eyebrow">KEEP YOUR BEST FINDS CLOSE</p><h2>Saved lessons</h2></div><span>{saved.length} saved</span></div>
        {saved.length ? <div className="learning-lesson-row">{saved.slice(0,4).map(item => <Link to={`/video/${item.id}`} className="learning-lesson-card" key={item.id}><img src={item.thumbnail} alt="" /><span className="lesson-card-play">▶</span><strong>{item.title}</strong><small>{item.channel || "Saved lesson"}</small></Link>)}</div> : <div className="dashboard-empty">Save videos from their cards to build your personal lesson queue.</div>}
      </section>
      <div className="dashboard-library-actions"><span>Everything stays saved on this device.</span><button type="button" onClick={onRefresh}>Refresh learning activity</button></div>
    </section>
  );
};

const Feed = () => {
  const [selectedCategory, setSelectedCategory] = useState("All subjects");
  const [videos, setVideos] = useState(null);
  const [nextPageToken, setNextPageToken] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [library, setLibrary] = useState({ recent: [], saved: [], notes: [], completed: [] });
  const refreshLibrary = useCallback(() => setLibrary({ recent: readList(RECENT_KEY), saved: readList(SAVED_KEY), notes: getNotes(), completed: readList(COMPLETED_KEY) }), []);

  useEffect(() => {
    refreshLibrary();
    const refresh = () => refreshLibrary();
    window.addEventListener("storage", refresh);
    window.addEventListener("streamora:library-updated", refresh);
    return () => { window.removeEventListener("storage", refresh); window.removeEventListener("streamora:library-updated", refresh); };
  }, [refreshLibrary]);

  useEffect(() => {
    let active = true;
    setVideos(null); setNextPageToken(""); setError("");
    fetchFromAPI(`search?part=snippet&q=${encodeURIComponent(categories.find(category => category.name === selectedCategory)?.query || selectedCategory)}&type=video&videoCategoryId=27&safeSearch=strict&relevanceLanguage=en&maxResults=50`)
      .then(data => { if (active) { setVideos(Array.isArray(data?.items) ? data.items : []); setNextPageToken(data?.nextPageToken || ""); } })
      .catch((requestError) => { if (active) { setVideos([]); setError(getVideoApiErrorMessage(requestError, "We couldn't load videos right now. Check your connection and try again.")); } });
    return () => { active = false; };
  }, [selectedCategory]);

  const retry = () => {
    setVideos(null); setNextPageToken(""); setError("");
    fetchFromAPI(`search?part=snippet&q=${encodeURIComponent(categories.find(category => category.name === selectedCategory)?.query || selectedCategory)}&type=video&videoCategoryId=27&safeSearch=strict&relevanceLanguage=en&maxResults=50`)
      .then(data => { setVideos(Array.isArray(data?.items) ? data.items : []); setNextPageToken(data?.nextPageToken || ""); })
      .catch((requestError) => { setVideos([]); setError(getVideoApiErrorMessage(requestError, "Still unable to load videos. Please try again in a moment.")); });
  };

  const loadMore = async () => {
    if (!nextPageToken || loadingMore) return;
    setLoadingMore(true);
    try {
      const query = categories.find(category => category.name === selectedCategory)?.query || selectedCategory;
      const endpoint = "search?part=snippet&q=" + encodeURIComponent(query) + "&type=video&videoCategoryId=27&safeSearch=strict&relevanceLanguage=en&maxResults=50&pageToken=" + encodeURIComponent(nextPageToken);
      const data = await fetchFromAPI(endpoint);
      const extra = Array.isArray(data?.items) ? data.items : [];
      setVideos(current => [...(current || []), ...extra.filter(item => !(current || []).some(existing => existing.id?.videoId === item.id?.videoId))]);
      setNextPageToken(data?.nextPageToken || "");
    } catch (requestError) {
      setError(getVideoApiErrorMessage(requestError, "Could not load more study videos. Please try again."));
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <section className="feed-page">
      <Dashboard {...library} onRefresh={refreshLibrary} />
      <section id="discover-lessons" className="discover-section">
        <div className="dashboard-section-heading discover-heading"><div><p className="eyebrow">LEARN SOMETHING NEW</p><h2>Discover lessons</h2><p>Find your next skill, idea, or breakthrough.</p></div></div>
        <Sidebar selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} />
        <div className="section-heading"><div><p className="eyebrow">CURATED FOR YOU</p><h2>{selectedCategory} <span>videos</span></h2></div><span className="section-note">Choose a lesson and start learning</span></div>
        {error ? <div className="error-panel" role="alert"><strong>Something interrupted your stream</strong><p>{error}</p><button onClick={retry} className="primary-button">Try again</button></div> : <><Videos videos={videos} />{nextPageToken && <div className="load-more-wrap"><button type="button" className="load-more-button" onClick={loadMore} disabled={loadingMore}>{loadingMore ? "Loading more lessons…" : "Load more study videos"}</button></div>}</>}
      </section>
      <footer className="site-footer">© {new Date().getFullYear()} Steamora. Learn at your own pace.</footer>
    </section>
  );
};

export default Feed;
