import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Box } from "@mui/material";
import { NavBar, Feed, SearchFeed, VideoDetails, ChannelDetail } from "./components";

const App = () => (
  <BrowserRouter>
    <Box sx={{ minHeight: "100vh", background: "#09090d" }}>
      <NavBar />
      <Routes>
        <Route path="/" element={<Feed />} />
        <Route path="/video/:id" element={<VideoDetails />} />
        <Route path="/channel/:id" element={<ChannelDetail />} />
        <Route path="/search/:searchTerm" element={<SearchFeed />} />
        <Route path="*" element={<Feed />} />
      </Routes>
    </Box>
  </BrowserRouter>
);

export default App;
