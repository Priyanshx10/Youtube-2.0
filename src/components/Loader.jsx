import React from "react";
import { Box, CircularProgress } from "@mui/material";

const Loader = () => (
  <Box className="loading-state" role="status" aria-label="Loading videos">
    <CircularProgress size={30} thickness={4} />
    <span>Finding something worth watching…</span>
  </Box>
);

export default Loader;
