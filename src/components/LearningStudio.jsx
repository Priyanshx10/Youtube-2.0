import React, { useEffect, useMemo, useRef, useState } from "react";
import { Box, Button, Chip, Divider, Stack, Typography } from "@mui/material";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import ContentPasteOutlinedIcon from "@mui/icons-material/ContentPasteOutlined";

const storageKey = (videoId) => `streamora:learning-notes:${videoId}`;

const LearningStudio = ({ videoId, videoTitle, channelTitle, playerRef }) => {
  const editorRef = useRef(null);
  const imageInputRef = useRef(null);
  const [savedAt, setSavedAt] = useState(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [wordCount, setWordCount] = useState(0);

  const title = useMemo(() => videoTitle || "Untitled lesson", [videoTitle]);

  useEffect(() => {
    const saved = localStorage.getItem(storageKey(videoId));
    if (editorRef.current) editorRef.current.innerHTML = saved || "";
    setWordCount((saved || "").replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length);
    setHasLoaded(true);
    setSavedAt(saved ? new Date() : null);
  }, [videoId]);

  const saveNotes = () => {
    if (!editorRef.current || !hasLoaded) return;
    const html = editorRef.current.innerHTML;
    localStorage.setItem(storageKey(videoId), html);
    setSavedAt(new Date());
    setWordCount(editorRef.current.innerText.trim().split(/\s+/).filter(Boolean).length);
  };

  const updateCount = () => {
    if (!editorRef.current) return;
    setWordCount(editorRef.current.innerText.trim().split(/\s+/).filter(Boolean).length);
    window.clearTimeout(updateCount.timer);
    updateCount.timer = window.setTimeout(saveNotes, 500);
  };

  const insertImage = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const image = document.createElement("img");
      image.src = reader.result;
      image.alt = file.name || "Pasted note image";
      image.className = "learning-note-image";
      image.style.maxWidth = "100%";
      image.style.height = "auto";
      const selection = window.getSelection();
      if (selection && selection.rangeCount && editorRef.current?.contains(selection.anchorNode)) {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        range.insertNode(image);
        range.setStartAfter(image);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        editorRef.current?.appendChild(image);
      }
      saveNotes();
    };
    reader.readAsDataURL(file);
  };

  const handlePaste = (event) => {
    const items = Array.from(event.clipboardData?.items || []);
    const imageItem = items.find((item) => item.type.startsWith("image/"));
    if (imageItem) {
      event.preventDefault();
      insertImage(imageItem.getAsFile());
    }
  };

  const addTimestamp = () => {
    const seconds = playerRef?.current?.getCurrentTime?.() || 0;
    const stamp = new Date(seconds * 1000).toISOString().slice(11, 19);
    const link = document.createElement("span");
    link.className = "learning-timestamp";
    link.textContent = `[ ${stamp} ] `;
    link.title = "Video timestamp";
    const selection = window.getSelection();
    if (selection && selection.rangeCount && editorRef.current?.contains(selection.anchorNode)) {
      const range = selection.getRangeAt(0);
      range.insertNode(link);
      range.setStartAfter(link);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    } else {
      editorRef.current?.appendChild(link);
    }
    saveNotes();
  };

  const exportPdf = () => {
    saveNotes();
    window.setTimeout(() => window.print(), 100);
  };

  return (
    <Box className="learning-studio">
      <Stack className="learning-header" direction={{ xs: "column", sm: "row" }} alignItems={{ sm: "center" }} justifyContent="space-between" gap={1.5}>
        <Box>
          <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
            <Typography variant="h6" fontWeight={800}>Learning notes</Typography>
            <Chip size="small" label="Autosaved on this device" color="success" variant="outlined" />
          </Stack>
          <Typography variant="caption" color="text.secondary">{wordCount} words · {savedAt ? `Saved ${savedAt.toLocaleTimeString()}` : "Start writing to create your notes"}</Typography>
        </Box>
        <Stack direction="row" gap={1} flexWrap="wrap">
          <Button size="small" variant="outlined" startIcon={<AccessTimeOutlinedIcon />} onClick={addTimestamp}>Add timestamp</Button>
          <Button size="small" variant="outlined" startIcon={<ImageOutlinedIcon />} onClick={() => imageInputRef.current?.click()}>Add image</Button>
          <Button size="small" variant="contained" startIcon={<PictureAsPdfOutlinedIcon />} onClick={exportPdf}>Export PDF</Button>
        </Stack>
      </Stack>
      <Divider sx={{ borderColor: "rgba(255,255,255,.09)", my: 1.5 }} />
      <Stack direction="row" gap={1} alignItems="center" sx={{ color: "text.secondary", mb: 1 }}>
        <ContentPasteOutlinedIcon sx={{ fontSize: 17 }} />
        <Typography variant="caption">Paste screenshots with Ctrl/Cmd + V, or drag images into your notes.</Typography>
      </Stack>
      <input ref={imageInputRef} type="file" accept="image/*" hidden onChange={(event) => insertImage(event.target.files?.[0])} />
      <div
        ref={editorRef}
        className="learning-editor"
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Start taking notes here…

Use headings, bullet points, code snippets, explanations, and screenshots from your lesson."
        onInput={updateCount}
        onPaste={handlePaste}
        onDrop={(event) => {
          event.preventDefault();
          Array.from(event.dataTransfer.files).forEach(insertImage);
        }}
        onDragOver={(event) => event.preventDefault()}
      />
      <div className="print-only learning-print">
        <h1>{title}</h1>
        <p>{channelTitle || "YouTube lesson"} · Streamora Learning Notes</p>
        <hr />
        <div dangerouslySetInnerHTML={{ __html: editorRef.current?.innerHTML || "" }} />
      </div>
    </Box>
  );
};

export default LearningStudio;
