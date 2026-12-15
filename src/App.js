import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Box } from "@mui/material";
import { NavBar, Feed, SearchFeed, VideoDetails, ChannelDetail } from "./components";

const NotFound = () => (
  <Box className="empty-state">
    <div className="empty-state-icon">404</div>
    <h2>This page wandered off</h2>
    <p>The page you're looking for doesn't exist.</p>
    <a className="primary-link" href="/">Back to discover</a>
  </Box>
);

const App = () => (
  <BrowserRouter>
    <Box className="app-shell">
      <NavBar />
      <main className="page-shell">
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/video/:id" element={<VideoDetails />} />
          <Route path="/channel/:id" element={<ChannelDetail />} />
          <Route path="/search/:searchTerm" element={<SearchFeed />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </Box>
  </BrowserRouter>
);

export default App;
