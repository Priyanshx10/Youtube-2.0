import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";

const SearchBar = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const onSubmit = (event) => {
    event.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;
    navigate(`/search/${encodeURIComponent(query)}`);
    setSearchTerm("");
  };

  return (
    <form className="search-form" onSubmit={onSubmit} role="search">
      <SearchIcon className="search-leading-icon" aria-hidden="true" />
      <input
        aria-label="Search videos"
        placeholder="Search videos, creators and topics"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
      />
      <button type="submit" aria-label="Submit search" disabled={!searchTerm.trim()}>
        <SearchIcon />
      </button>
    </form>
  );
};

export default SearchBar;
