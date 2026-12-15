import React from "react";
import { Link } from "react-router-dom";
import { SearchBar } from ".";

const Brand = () => (
  <Link to="/" className="brand" aria-label="Steamora home">
    <span className="brand-mark" aria-hidden="true"><span /></span>
    <span className="brand-name">steamora</span>
  </Link>
);

const NavBar = () => (
  <header className="topbar">
    <div className="topbar-inner">
      <Brand />
      <div className="topbar-search"><SearchBar /></div>
      <Link to="/" className="topbar-home">Discover</Link>
    </div>
  </header>
);

export default NavBar;
