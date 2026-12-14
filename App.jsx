import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Home, Compass, Camera, MessageCircle, UserRound, Search, Sun, Moon,
  Heart, MessageSquare, Send, ImagePlus, Video, X, SwitchCamera,
  Zap, Grid3X3, Timer, Newspaper, Plus, ArrowLeft, Trash2, Download,
  Settings, ShieldCheck, CircleHelp, Radio, Aperture, Play, Pause
} from "lucide-react";
import { getAllRecords, putRecord, deleteRecord } from "./storage";

const uid = () => crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
const formatDate = (d) => new Date(d).toLocaleString();

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("britume-theme") || "dark");
  const [tab, setTab] = useState("Home");
  const [posts, setPosts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState("");
  const [caption, setCaption] = useState("");
  const [draftMedia, setDraftMedia] = useState(null);
  const [commentFor, setCommentFor] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [chatText, setChatText] = useState("");
  const [chatName, setChatName] = useState("My notes");
  const [displayName, setDisplayName] = useState(() => localStorage.getItem("britume-name") || "BRITUME Creator");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getAllRecords().then(records => {
      if (!active) return;
      setPosts(records.filter(x => x.kind === "post").sort((a,b) => b.createdAt-a.createdAt));
      setMessages(records.filter(x => x.kind === "message").sort((a,b) => a.createdAt-b.createdAt));
    }).catch(() => notify("Local storage is unavailable in this browser."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("britume-theme", theme);
  }, [theme]);

  function notify(text) {
    setToast(text);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(""), 2600);
  }

  async function addPost(media, text) {
    const post = {
      id: uid(), kind: "post", author: displayName, caption: text.trim(),
      mediaBlob: media.blob, mediaType: media.type, createdAt: Date.now(),
      likes: [], comments: []
    };
    await putRecord(post.id, post);
    setPosts(old => [post, ...old]);
    setDraftMedia(null); setCaption(""); setTab("Home");
    notify("Your post was saved on this device.");
  }

  async function toggleLike(post) {
    const next = { ...post, likes: post.likes.includes("local-user")
      ? post.likes.filter(x => x !== "local-user") : [...post.likes, "local-user"] };
    await putRecord(next.id, next);
    setPosts(old => old.map(p => p.id === next.id ? next : p));
  }

  async function addComment(post) {
    if (!commentText.trim()) return;
    const next = { ...post, comments: [...post.comments, { id: uid(), author: displayName, text: commentText.trim(), createdAt: Date.now() }] };
    await putRecord(next.id, next);
    setPosts(old => old.map(p => p.id === next.id ? next : p));
    setCommentText("");
    notify("Comment saved locally.");
  }

  async function sendMessage(e) {
    e.preventDefault();
    if (!chatText.trim()) return;
    const msg = { id: uid(), kind: "message", text: chatText.trim(), author: displayName, conversation: chatName, createdAt: Date.now() };
    await putRecord(msg.id, msg);
    setMessages(old => [...old, msg]);
    setChatText("");
  }

  async function removePost(post) {
    await deleteRecord(post.id);
    setPosts(old => old.filter(p => p.id !== post.id));
    notify("Post deleted from this device.");
  }

  const filteredPosts = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return posts;
    return posts.filter(p => `${p.author} ${p.caption}`.toLowerCase().includes(q));
  }, [posts, query]);

  const nav = [
    ["Home", Home], ["Discover", Compass], ["Create", Camera],
    ["Chat", MessageCircle], ["Profile", UserRound]
  ];

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={() => setTab("Home")} aria-label="BRITUME home">BRITUME<span>.</span></button>
      <div className="top-actions">
        <span className="local-pill"><span className="status-dot"/> Local mode</span>
        <button className="icon-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Toggle theme">
          {theme === "dark" ? <Sun size={19}/> : <Moon size={19}/>}
        </button>
      </div>
    </header>

    <main className="main-content">
      {tab === "Home" && <section className="page">
        <div className="page-heading"><div><p className="eyebrow">YOUR SPACE</p><h1>Welcome to BRITUME.</h1><p className="muted">Create. Connect. Discover.</p></div>
          <button className="primary-btn" onClick={() => setTab("Create")}><Plus size={17}/> Create post</button></div>
        <div className="searchbar"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search posts on this device..." /></div>
        <div className="section-title"><h2>Your community</h2><span className="muted small">{posts.length} local posts</span></div>
        {loading ? <div className="empty-state">Loading your local content…</div> :
          filteredPosts.length ? <div className="feed">{filteredPosts.map(post =>
            <PostCard key={post.id} post={post} onLike={() => toggleLike(post)}
              onComment={() => setCommentFor(commentFor === post.id ? null : post.id)}
              onDelete={() => removePost(post)} showComments={commentFor === post.id}
              commentText={commentText} setCommentText={setCommentText} submitComment={() => addComment(post)} />
          )}</div> :
          <div className="empty-state"><div className="empty-icon"><Aperture size={28}/></div><h3>No posts found yet</h3><p>Capture a moment or publish your first post. Your local feed will appear here.</p><button className="primary-btn" onClick={() => setTab("Create")}><Camera size={17}/> Open camera</button></div>}
      </section>}

      {tab === "Discover" && <section className="page">
        <p className="eyebrow">EXPLORE</p><h1>Discover</h1><p className="muted">Find posts saved in this browser. Global discovery will arrive with accounts and cloud services.</p>
        <div className="searchbar"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search captions and creators..." /></div>
        {filteredPosts.length ? <div className="feed">{filteredPosts.map(post => <PostCard key={post.id} post={post} onLike={() => toggleLike(post)} onComment={() => setCommentFor(commentFor === post.id ? null : post.id)} onDelete={() => removePost(post)} showComments={commentFor === post.id} commentText={commentText} setCommentText={setCommentText} submitComment={() => addComment(post)}/>)}</div> : <div className="empty-state"><Compass size={32}/><h3>Your discovery space is ready</h3><p>Posts you create on this device will be searchable here.</p></div>}
        <div className="info-panel"><Newspaper size={20}/><div><b>News integration is a later phase</b><p>Live news needs a licensed news source or publisher feeds. We won't present invented headlines as real news.</p></div></div>
      </section>}

      {tab === "Create" && <section className="page narrow">
        <p className="eyebrow">CREATE SOMETHING</p><h1>Share a moment.</h1><p className="muted">Capture with your device camera or choose existing media.</p>
        {draftMedia ? <div className="draft-card">
          <Media blob={draftMedia.blob} type={draftMedia.type} controls/>
          <button className="text-btn danger" onClick={() => setDraftMedia(null)}><Trash2 size={15}/> Remove media</button>
        </div> : <div className="create-options">
          <button className="create-option" onClick={() => setCameraOpen(true)}><div className="option-icon"><Camera/></div><b>Open camera</b><span>Take a photo or record video</span></button>
          <label className="create-option"><div className="option-icon"><ImagePlus/></div><b>Choose media</b><span>Select a photo or video</span><input hidden type="file" accept="image/*,video/*" onChange={async e => {const f=e.target.files?.[0]; if(f) setDraftMedia({blob:f,type:f.type}); e.target.value="";}}/></label>
        </div>}
        <label className="field-label">Caption</label><textarea className="caption-input" value={caption} onChange={e => setCaption(e.target.value)} maxLength={1000} placeholder="What's happening?"/>
        <div className="form-footer"><span className="muted small">{caption.length}/1000</span><button className="primary-btn" disabled={!draftMedia} onClick={() => addPost(draftMedia, caption)}><Send size={16}/> Publish locally</button></div>
        <p className="privacy-note"><ShieldCheck size={15}/> Your media stays in this browser until cloud storage is connected.</p>
      </section>}

      {tab === "Chat" && <section className="page chat-page">
        <p className="eyebrow">MESSAGES</p><h1>Chat</h1>
        <div className="info-panel"><MessageCircle size={20}/><div><b>Local notes mode</b><p>Messages are saved only in this browser. Other people cannot receive them until BRITUME accounts and realtime chat are connected.</p></div></div>
        <label className="field-label">Conversation label</label><input className="text-input" value={chatName} onChange={e => setChatName(e.target.value)} maxLength={40}/>
        <div className="chat-history">{messages.filter(m => m.conversation === chatName).map(m => <div className="message-bubble" key={m.id}><p>{m.text}</p><span>{formatDate(m.createdAt)}</span></div>)}
          {!messages.some(m => m.conversation === chatName) && <div className="chat-empty">Write a note to test the local messaging interface.</div>}
        </div>
        <form className="chat-compose" onSubmit={sendMessage}><input value={chatText} onChange={e => setChatText(e.target.value)} placeholder="Write a message..." maxLength={2000}/><button className="primary-btn" disabled={!chatText.trim()}><Send size={17}/></button></form>
      </section>}

      {tab === "Profile" && <section className="page narrow">
        <p className="eyebrow">YOUR ACCOUNT</p><h1>Profile</h1>
        <div className="profile-card"><div className="avatar"><UserRound size={32}/></div><h2>{displayName}</h2><p className="muted">Local creator profile</p><span className="local-pill">Not connected to an account</span></div>
        <label className="field-label">Display name</label><input className="text-input" value={displayName} onChange={e => {setDisplayName(e.target.value); localStorage.setItem("britume-name", e.target.value);}} maxLength={40}/>
        <div className="stats-grid"><div><b>{posts.length}</b><span>Posts on device</span></div><div><b>{posts.reduce((n,p) => n+p.likes.length,0)}</b><span>Local likes</span></div><div><b>{messages.length}</b><span>Local messages</span></div></div>
        <div className="info-panel"><Settings size={20}/><div><b>Account settings</b><p>Cloud account creation, password recovery and profile sync will be added with Supabase.</p></div></div>
      </section>}
    </main>

    <nav className="bottom-nav" aria-label="Main navigation">
      {nav.map(([name, Icon]) => <button key={name} className={tab === name ? "nav-item active" : "nav-item"} onClick={() => {setTab(name); if(name !== "Create") setDraftMedia(null);}}>
        <Icon size={20}/><span>{name}</span>
      </button>)}
    </nav>

    {cameraOpen && <CameraModal onClose={() => setCameraOpen(false)} onCapture={media => {setDraftMedia(media);setCameraOpen(false);}} notify={notify}/>}
    {toast && <div className="toast" role="status">{toast}</div>}
  </div>;
}

function Media({blob, type, controls=false}) {
  const [url, setUrl] = useState("");
  useEffect(() => { if(!blob) return; const u=URL.createObjectURL(blob); setUrl(u); return () => URL.revokeObjectURL(u); }, [blob]);
  if (!url) return null;
  return type?.startsWith("video") ? <video src={url} controls={controls} playsInline className="post-media"/> : <img src={url} className="post-media" alt="User uploaded content"/>;
}

function PostCard({post,onLike,onComment,onDelete,showComments,commentText,setCommentText,submitComment}) {
  return <article className="post-card">
    <div className="post-head"><div className="avatar small-avatar"><UserRound size={17}/></div><div className="post-author"><b>{post.author || "BRITUME Creator"}</b><span>{formatDate(post.createdAt)}</span></div><button className="icon-btn subtle-btn" onClick={onDelete} aria-label="Delete post"><Trash2 size={16}/></button></div>
    {post.caption && <p className="post-caption">{post.caption}</p>}
    {post.mediaBlob && <Media blob={post.mediaBlob} type={post.mediaType} controls/>}
    <div className="post-actions"><button onClick={onLike} className={post.likes.includes("local-user") ? "liked" : ""}><Heart size={18} fill={post.likes.includes("local-user") ? "currentColor" : "none"}/>{post.likes.length}</button><button onClick={onComment}><MessageSquare size={18}/>{post.comments.length}</button></div>
    {showComments && <div className="comments"><div className="comment-list">{post.comments.map(c => <p key={c.id}><b>{c.author}: </b>{c.text}</p>)}</div><form onSubmit={e => {e.preventDefault();submitComment();}} className="comment-form"><input value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Write a comment..." maxLength={500}/><button disabled={!commentText.trim()}><Send size={16}/></button></form></div>}
  </article>;
}

function CameraModal({onClose,onCapture,notify}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const [facing,setFacing] = useState("environment");
  const [mode,setMode] = useState("photo");
  const [quality,setQuality] = useState("high");
  const [recording,setRecording] = useState(false);
  const [torch,setTorch] = useState(false);
  const [timer,setTimer] = useState("off");
  const [error,setError] = useState("");
  const [devices,setDevices] = useState([]);
  const [grid,setGrid] = useState(true);

  useEffect(() => { startCamera(); return stopCamera; }, [facing, quality, mode]);

  async function startCamera() {
    stopCamera();
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access is not available. Use HTTPS or localhost in a supported browser."); return;
    }
    try {
      const resolutions = {
        standard: {width:{ideal:1280},height:{ideal:720}},
        high: {width:{ideal:1920},height:{ideal:1080}},
        max: {width:{ideal:3840},height:{ideal:2160}}
      };
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: mode === "video",
        video: { facingMode: {ideal:facing}, ...resolutions[quality] }
      });
      streamRef.current = stream;
      if(videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play().catch(()=>{}); }
      const all = await navigator.mediaDevices.enumerateDevices();
      setDevices(all.filter(d => d.kind === "videoinput"));
    } catch (e) {
      setError(e.name === "NotAllowedError" ? "Camera permission was denied. Allow camera access in your browser settings." :
        e.name === "NotFoundError" ? "No camera was found on this device." : `Could not start camera: ${e.message}`);
    }
  }

  function stopCamera() {
    if(recorderRef.current?.state === "recording") recorderRef.current.stop();
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
  }

  async function capturePhoto() {
    if(timer !== "off") {
      const seconds = Number(timer);
      notify(`Photo timer: ${seconds} seconds`);
      await new Promise(r => setTimeout(r, seconds * 1000));
    }
    const video = videoRef.current;
    if(!video?.videoWidth) { setError("Camera is not ready yet."); return; }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video,0,0,canvas.width,canvas.height);
    canvas.toBlob(blob => { if(blob) onCapture({blob,type:"image/jpeg"}); }, "image/jpeg", 0.94);
  }

  function startRecording() {
    const stream = streamRef.current;
    if(!stream) { setError("Camera is not ready."); return; }
    if(!window.MediaRecorder) { setError("Video recording is not supported in this browser."); return; }
    try {
      const candidates = ["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];
      const mimeType = candidates.find(t => MediaRecorder.isTypeSupported(t));
      const recorder = new MediaRecorder(stream, mimeType ? {mimeType} : undefined);
      chunksRef.current = [];
      recorder.ondataavailable = e => { if(e.data.size) chunksRef.current.push(e.data); };
      recorder.onerror = () => setError("Video recording failed.");
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current,{type:recorder.mimeType || "video/webm"});
        if(blob.size) onCapture({blob,type:blob.type});
        setRecording(false);
      };
      recorder.start(250);
      recorderRef.current = recorder;
      setRecording(true);
    } catch(e) { setError(`Cannot start recording: ${e.message}`); }
  }

  function stopRecording() { if(recorderRef.current?.state === "recording") recorderRef.current.stop(); }

  async function toggleTorch() {
    const track = streamRef.current?.getVideoTracks()[0];
    const caps = track?.getCapabilities?.();
    if(!caps?.torch) { notify("Torch control is not supported by this camera/browser."); return; }
    try { await track.applyConstraints({advanced:[{torch:!torch}]}); setTorch(!torch); }
    catch { notify("Unable to change torch setting."); }
  }

  return <div className="modal-backdrop">
    <section className="camera-modal">
      <header className="modal-head"><div><p className="eyebrow">BRITUME CAMERA</p><b>{mode === "photo" ? "Photo capture" : "Video recording"}</b></div><button className="icon-btn" onClick={onClose}><X/></button></header>
      <div className="camera-preview">
        <video ref={videoRef} autoPlay muted playsInline/>
        {grid && <div className="camera-grid"><i/><i/></div>}
        {recording && <span className="recording-indicator"><span/> RECORDING</span>}
        {error && <div className="camera-error">{error}<button className="text-btn" onClick={startCamera}>Try again</button></div>}
      </div>
      <div className="camera-controls">
        <div className="camera-toolbar">
          <button className="tool-btn" onClick={() => setFacing(f => f === "environment" ? "user" : "environment")}><SwitchCamera/><span>Flip</span></button>
          <button className={grid ? "tool-btn selected" : "tool-btn"} onClick={() => setGrid(!grid)}><Grid3X3/><span>Grid</span></button>
          <button className="tool-btn" onClick={toggleTorch}><Zap/><span>Torch</span></button>
          <button className="tool-btn" onClick={() => setTimer(t => t === "off" ? "3" : t === "3" ? "10" : "off")}><Timer/><span>Timer {timer === "off" ? "Off" : `${timer}s`}</span></button>
        </div>
        <div className="camera-settings">
          <label>Resolution<select value={quality} onChange={e => setQuality(e.target.value)}><option value="standard">720p target</option><option value="high">1080p target</option><option value="max">4K target</option></select></label>
          <label>Mode<select value={mode} onChange={e => setMode(e.target.value)}><option value="photo">Photo</option><option value="video">Video</option></select></label>
        </div>
        <div className="capture-row">
          <div className="camera-status">{devices.length ? `${devices.length} camera device(s)` : "Waiting for camera"}</div>
          {mode === "photo" ? <button className="shutter" onClick={capturePhoto} aria-label="Take photo"><span/></button> :
            <button className={recording ? "record-button recording" : "record-button"} onClick={recording ? stopRecording : startRecording}>{recording ? <Pause/> : <Play/>}</button>}
          <div className="camera-status"> {mode === "photo" ? "Capture" : recording ? "Stop" : "Record"}</div>
        </div>
      </div>
      <p className="camera-footnote">Available camera quality and controls depend on your device and browser.</p>
    </section>
  </div>;
}
