"use client";

import { useState } from "react";

type IconName =
  | "spark"
  | "home"
  | "folder"
  | "chart"
  | "settings"
  | "upload"
  | "link"
  | "play"
  | "download"
  | "dots"
  | "plus";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    spark: <><path d="m12 3-1.5 4.5L6 9l4.5 1.5L12 15l1.5-4.5L18 9l-4.5-1.5L12 3Z" /><path d="m5 14-.8 2.2L2 17l2.2.8L5 20l.8-2.2L8 17l-2.2-.8L5 14Z" /></>,
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M9 20v-6h6v6" /></>,
    folder: <><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" /></>,
    chart: <><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-2.6V20a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L7.6 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 6.4 14h-.2v-2.6h.2A1.7 1.7 0 0 0 8 10.4a1.7 1.7 0 0 0-.3-1.9L7.6 8l1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 12.4 5v-.2H15V5a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 8l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2V14H21a1.7 1.7 0 0 0-1.6 1Z" /></>,
    upload: <><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M5 20h14" /></>,
    link: <><path d="M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1" /><path d="M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 12 20l1.1-1.1" /></>,
    play: <path d="m9 7 8 5-8 5V7Z" />,
    download: <><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></>,
    dots: <><circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

const clips = [
  { title: "Why simplicity wins", time: "12:18 - 12:42", score: 94, duration: "0:24", color: "violet", caption: "THE BEST IDEAS ARE USUALLY\nTHE SIMPLEST ONES" },
  { title: "The biggest mistake creators make", time: "18:05 - 18:31", score: 89, duration: "0:26", color: "orange", caption: "STOP CHASING\nPERFORMANCE" },
  { title: "Building a creative routine", time: "24:44 - 25:11", score: 82, duration: "0:27", color: "blue", caption: "CONSISTENCY BEATS\nMOTIVATION" },
];

export default function Home() {
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [activeClip, setActiveClip] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [url, setUrl] = useState("");

  const generate = () => {
    setGenerating(true);
    window.setTimeout(() => setGenerating(false), 1800);
  };

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><Icon name="spark" size={18} /></span>
          <span>ClipAI</span>
        </div>

        <nav className="nav" aria-label="Main navigation">
          {([
            ["Dashboard", "home"],
            ["Projects", "folder"],
            ["Analytics", "chart"],
          ] as [string, IconName][]).map(([label, icon]) => (
            <button key={label} className={activeNav === label ? "nav-item active" : "nav-item"} onClick={() => setActiveNav(label)}>
              <Icon name={icon} size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item"><Icon name="settings" size={19} /><span>Settings</span></button>
          <div className="profile">
            <div className="avatar">JD</div>
            <div><strong>Jordan Davis</strong><span>jordan@clipai.co</span></div>
            <Icon name="dots" size={18} />
          </div>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Workspace</p>
            <h1>Good morning, Jordan</h1>
          </div>
          <button className="new-project" onClick={() => setUrl("")}>
            <Icon name="plus" size={18} />
            New project
          </button>
        </header>

        <div className="content">
          <section className="create-card">
            <div className="create-heading">
              <div>
                <p className="eyebrow">Create clips</p>
                <h2>Turn a video into highlights</h2>
              </div>
              <span className="ai-badge"><Icon name="spark" size={14} /> AI powered</span>
            </div>

            <div className="source-row">
              <label className="source-field">
                <Icon name="link" size={18} />
                <input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="Paste a YouTube or video URL" />
              </label>
              <span className="or">or</span>
              <button className="upload-button" onClick={() => generate()}><Icon name="upload" size={18} /> Upload file</button>
            </div>

            <div className="options-row">
              <div className="option">
                <span>Clip length</span>
                <button>Auto <span className="chevron">⌄</span></button>
              </div>
              <div className="option">
                <span>Format</span>
                <button>9:16 <span className="chevron">⌄</span></button>
              </div>
              <button className={generating ? "generate-button loading" : "generate-button"} onClick={generate} disabled={generating}>
                <Icon name="spark" size={17} />
                {generating ? "Finding moments..." : "Generate clips"}
              </button>
            </div>
          </section>

          <section className="clips-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Recent clips</p>
                <h2>Your highlights</h2>
              </div>
              <button className="text-button">View all <span>→</span></button>
            </div>

            <div className="clips-grid">
              {clips.map((clip, index) => (
                <article key={clip.title} className={activeClip === index ? "clip-card selected" : "clip-card"} onClick={() => setActiveClip(index)}>
                  <div className={`thumbnail ${clip.color}`}>
                    <div className="thumbnail-noise" />
                    <div className="caption">{clip.caption}</div>
                    <button className="play-button" aria-label={`Play ${clip.title}`}><Icon name="play" size={22} /></button>
                    <span className="duration">{clip.duration}</span>
                  </div>
                  <div className="clip-details">
                    <div>
                      <h3>{clip.title}</h3>
                      <p>{clip.time}</p>
                    </div>
                    <div className="score" title="Virality score">
                      <span>{clip.score}</span>
                      <small>score</small>
                    </div>
                  </div>
                  <button className="download-button" aria-label={`Download ${clip.title}`}>
                    <Icon name="download" size={17} />
                    Export
                  </button>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
