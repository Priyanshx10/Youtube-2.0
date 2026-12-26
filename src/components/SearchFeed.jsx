import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchFromAPI, getVideoApiErrorMessage } from "../utils/fetchFromAPI";
import { Videos } from "./";

const SearchFeed = () => {
  const [videos, setVideos] = useState(null);
  const [error, setError] = useState("");
  const { searchTerm = "" } = useParams();
  const query = searchTerm.trim();

  useEffect(() => {
    let active = true;
    setVideos(null);
    setError("");

    if (!query) {
      setVideos([]);
      return () => { active = false; };
    }

    fetchFromAPI(`search?part=snippet&q=${encodeURIComponent(query)}&type=video&safeSearch=moderate&regionCode=IN&relevanceLanguage=en&maxResults=24`)
      .then((data) => { if (active) setVideos(Array.isArray(data?.items) ? data.items : []); })
      .catch((requestError) => {
        if (active) {
          setVideos([]);
          setError(getVideoApiErrorMessage(requestError, "Search is temporarily unavailable. Please try again."));
        }
      });

    return () => { active = false; };
  }, [query]);

  return (
    <section className="content-page">
      <div className="section-heading search-heading">
        <div><p className="eyebrow">STUDY SEARCH</p><h1>Study results for <span>“{query}”</span></h1></div>
      </div>
      {error ? <div className="error-panel" role="alert"><strong>We couldn't complete that search</strong><p>{error}</p></div> : <Videos videos={videos} />}
    </section>
  );
};

export default SearchFeed;
