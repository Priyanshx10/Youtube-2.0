import React from "react";
import { Box, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { PlayArrowRounded } from "@mui/icons-material";
import { SearchBar } from ".";

const NavBar = () => (
  <Stack
    component="header"
    direction="row"
    alignItems="center"
    gap={{ xs: 1.5, sm: 3 }}
    px={{ xs: 1.5, sm: 3 }}
    py={1.5}
    sx={{
      position: "sticky", top: 0, zIndex: 20, width: "100%",
      background: "rgba(10, 12, 18, .88)", backdropFilter: "blur(18px)",
      borderBottom: "1px solid rgba(255,255,255,.08)",
    }}
  >
    <Link to="/" aria-label="Steamora home" style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
      <Box sx={{ width: 42, height: 42, borderRadius: "14px", display: "grid", placeItems: "center",
        color: "#081018", background: "linear-gradient(135deg,#9fffe0,#65c9ff)",
        boxShadow: "0 6px 24px rgba(101,201,255,.22)" }}>
        <PlayArrowRounded sx={{ fontSize: 31 }} />
      </Box>
      <Box sx={{ display: { xs: "none", sm: "block" } }}>
        <Typography sx={{ color: "#f4f8ff", fontWeight: 850, fontSize: 18, letterSpacing: "-.7px", lineHeight: 1.1 }}>steamora</Typography>
        <Typography sx={{ color: "#8493a8", fontSize: 9, letterSpacing: "1.7px", textTransform: "uppercase" }}>Watch something great</Typography>
      </Box>
    </Link>
    <Box sx={{ flex: 1, display: "flex", justifyContent: "center", minWidth: 0 }}>
      <SearchBar />
    </Box>
  </Stack>
);

export default NavBar;
