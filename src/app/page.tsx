"use client";

import { useState } from "react";
import {
  analyzeTranscript,
  formatTime,
  type ClipSuggestion,
} from "@/lib/analyze-transcript";

type IconName =
  | "spark"
  | "home"
  | "folder"
  | "chart"
  | "settings"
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

export default function Home() {
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [activeClip, setActiveClip] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [suggestions, setSuggestions] = useState<ClipSuggestion[]>([]);
  const [error, setError] = useState("");
  const [copiedClip, setCopiedClip] = useState<number | null>(null);

  const generate = () => {
    setError("");
    setCopiedClip(null);
    try {
      setSuggestions(analyzeTranscript(transcript));
      setActiveClip(0);
    } catch (analysisError) {
      setSuggestions([]);
      setError(
        analysisError instanceof Error
          ? analysisError.message
          : "Could not analyze this transcript.",
      );
    }
  };

  const copyTimecode = async (clip: ClipSuggestion, index: number) => {
    try {
      await navigator.clipboard.writeText(
        `${formatTime(clip.startSeconds)} - ${formatTime(clip.endSeconds)}`,
      );
      setCopiedClip(index);
      setError("");
    } catch {
      setError("Could not copy the timecode. Select and copy it from the clip card.");
    }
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
          <button
            className="new-project"
            onClick={() => {
              setTranscript("");
              setSuggestions([]);
              setError("");
            }}
          >
            <Icon name="plus" size={18} />
            New project
          </button>
        </header>

        <div className="content">
          <section className="create-card">
            <div className="create-heading">
              <div>
                <p className="eyebrow">Create clips</p>
                <h2>Find highlight moments in captions</h2>
              </div>
              <span className="ai-badge"><Icon name="spark" size={14} /> No API key needed</span>
            </div>

            <label className="transcript-label" htmlFor="transcript">
              Paste captions or a transcript
            </label>
            <textarea
              id="transcript"
              className="transcript-input"
              value={transcript}
              onChange={(event) => setTranscript(event.target.value)}
              placeholder={"Paste plain text, timestamped lines like [00:12:34] ..., or WebVTT/SRT captions."}
              rows={7}
            />
            <div className="analyze-row">
              <p>Transcript scoring runs in your browser. This suggests timestamps; it does not render video.</p>
              <button className="generate-button" onClick={generate}>
                <Icon name="spark" size={17} />
                Find clip moments
              </button>
            </div>
            {error && <p className="analysis-error" role="alert">{error}</p>}
          </section>

          <section className="clips-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Transcript analysis</p>
                <h2>{suggestions.length ? "Suggested moments" : "Clip suggestions"}</h2>
              </div>
              {suggestions.length > 0 && (
                <span className="result-count">{suggestions.length} moments ranked</span>
              )}
            </div>

            {suggestions.length ? (
              <div className="clips-grid">
                {suggestions.map((clip, index) => (
                  <article
                    key={`${clip.startSeconds}-${clip.title}`}
                    className={activeClip === index ? "clip-card selected" : "clip-card"}
                    onClick={() => setActiveClip(index)}
                  >
                    <div className={`thumbnail ${["violet", "orange", "blue"][index % 3]}`}>
                      <div className="thumbnail-noise" />
                      <span className="duration">
                        {formatTime(clip.startSeconds)} – {formatTime(clip.endSeconds)}
                      </span>
                      <div className="caption">{clip.text}</div>
                    </div>
                    <div className="clip-details">
                      <div>
                        <h3>{clip.title}</h3>
                        <p>{Math.round(clip.endSeconds - clip.startSeconds)} sec suggested segment</p>
                      </div>
                      <div className="score" title="Transcript engagement score">
                        <span>{clip.score}</span>
                        <small>score</small>
                      </div>
                    </div>
                    <button
                      className="download-button"
                      onClick={(event) => {
                        event.stopPropagation();
                        void copyTimecode(clip, index);
                      }}
                    >
                      <Icon name="download" size={17} />
                      {copiedClip === index ? "Copied" : "Copy timecodes"}
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-suggestions">
                Paste a transcript above and choose <strong>Find clip moments</strong> to see ranked excerpts and timecodes.
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
