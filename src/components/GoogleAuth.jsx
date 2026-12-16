import React, { useEffect, useRef, useState } from "react";

const PROFILE_KEY = "streamora:google-profile";
const GOOGLE_SCRIPT = "https://accounts.google.com/gsi/client";

const readProfile = () => {
  try { return JSON.parse(sessionStorage.getItem(PROFILE_KEY) || "null"); }
  catch { return null; }
};

const GoogleAuth = () => {
  const buttonRef = useRef(null);
  const [profile, setProfile] = useState(readProfile);
  const [status, setStatus] = useState("");
  const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || profile) return undefined;
    let cancelled = false;
    const initialize = () => {
      if (cancelled || !window.google?.accounts?.id || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          try {
            const payload = response.credential.split(".")[1];
            const claims = JSON.parse(decodeURIComponent(escape(window.atob(payload.replace(/-/g, "+").replace(/_/g, "/")))));
            const nextProfile = { name: claims.name || "Learner", email: claims.email || "", picture: claims.picture || "" };
            sessionStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
            setProfile(nextProfile);
            setStatus("");
          } catch {
            setStatus("Google sign-in could not be completed. Please try again.");
          }
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        type: "standard", theme: "filled_black", size: "large", shape: "pill",
        text: "signin_with", logo_alignment: "left", width: 210,
      });
    };
    const existing = document.querySelector('script[src="' + GOOGLE_SCRIPT + '"]');
    if (existing && window.google?.accounts?.id) initialize();
    else if (existing) existing.addEventListener("load", initialize, { once: true });
    else {
      const script = document.createElement("script");
      script.src = GOOGLE_SCRIPT;
      script.async = true;
      script.defer = true;
      script.onload = initialize;
      script.onerror = () => setStatus("Google sign-in is temporarily unavailable.");
      document.head.appendChild(script);
    }
    return () => { cancelled = true; };
  }, [clientId, profile]);

  const signOut = () => {
    sessionStorage.removeItem(PROFILE_KEY);
    setProfile(null);
    setStatus("");
    if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect();
  };

  if (profile) return (
    <div className="google-user">
      {profile.picture ? <img src={profile.picture} alt="" referrerPolicy="no-referrer" /> : <span className="google-user-initial">{profile.name?.[0] || "L"}</span>}
      <span className="google-user-name">{profile.name}</span>
      <button type="button" className="google-signout" onClick={signOut}>Sign out</button>
    </div>
  );

  return (
    <div className="google-auth">
      {clientId ? <div ref={buttonRef} className="google-button-slot" /> : <span className="google-auth-hint">Add Google OAuth client ID to enable sign in</span>}
      {status && <span className="google-auth-status" role="status">{status}</span>}
    </div>
  );
};

export default GoogleAuth;
