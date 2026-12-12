import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Paper, IconButton } from "@mui/material";
import { Search } from "@mui/icons-material";

const SearchBar = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;
    navigate(`/search/${encodeURIComponent(query)}`);
  };

  return (
    <Paper component="form" onSubmit={handleSubmit} role="search"
      sx={{ borderRadius: 20, border: "1px solid #343434", pl: 2, pr: 1,
        boxShadow: "none", mr: { sm: 2 }, display: "flex", alignItems: "center",
        background: "#171717", width: { xs: "min(58vw, 300px)", sm: 380 } }}>
      <input className="search-bar" aria-label="Search videos" placeholder="Search videos"
        value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
      <IconButton type="submit" aria-label="Submit search" sx={{ p: "10px", color: "#e5e5e5" }}>
        <Search />
      </IconButton>
    </Paper>
  );
};

export default SearchBar;
