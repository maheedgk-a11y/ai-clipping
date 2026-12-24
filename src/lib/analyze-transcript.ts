export type ClipSuggestion = {
  title: string;
  text: string;
  startSeconds: number;
  endSeconds: number;
  score: number;
};

type Cue = {
  startSeconds: number;
  endSeconds: number;
  text: string;
};

const hookWords = [
  "because",
  "best",
  "secret",
  "mistake",
  "never",
  "always",
  "actually",
  "surprising",
  "important",
  "imagine",
  "lesson",
  "problem",
  "solution",
  "why",
  "how",
];

function parseTime(value: string): number | undefined {
  const parts = value.replace(",", ".").split(":");
  const seconds = Number(parts.pop());
  const minutes = Number(parts.pop());
  const hours = parts.length ? Number(parts.pop()) : 0;

  if (
    !Number.isFinite(seconds) ||
    !Number.isFinite(minutes) ||
    !Number.isFinite(hours)
  ) {
    return undefined;
  }

  return hours * 3600 + minutes * 60 + seconds;
}

function cleanText(text: string): string {
  return text
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function wordsIn(text: string): number {
  return text.match(/\b[\p{L}\p{N}'’-]+\b/gu)?.length ?? 0;
}

function parseTimedCues(source: string): Cue[] {
  const cues: Cue[] = [];
  let currentCue: Cue | undefined;

  const saveCurrent = () => {
    if (currentCue?.text.trim()) {
      currentCue.text = cleanText(currentCue.text);
      cues.push(currentCue);
    }
    currentCue = undefined;
  };

  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line === "WEBVTT" || /^\d+$/.test(line)) {
      continue;
    }

    const range = line.match(
      /^((?:\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d+)?)\s*-->\s*((?:\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d+)?)/,
    );
    if (range) {
      saveCurrent();
      const startSeconds = parseTime(range[1]);
      const endSeconds = parseTime(range[2]);
      if (startSeconds !== undefined && endSeconds !== undefined && endSeconds > startSeconds) {
        currentCue = { startSeconds, endSeconds, text: "" };
      }
      continue;
    }

    const prefixed = line.match(
      /^\[?((?:\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d+)?)\]?\s*(?:[-–|:]\s*)?(.+)$/,
    );
    if (prefixed) {
      saveCurrent();
      const startSeconds = parseTime(prefixed[1]);
      const text = cleanText(prefixed[2]);
      if (startSeconds !== undefined && text) {
        currentCue = {
          startSeconds,
          endSeconds: startSeconds + Math.max(2, wordsIn(text) / 2.5),
          text,
        };
        saveCurrent();
      }
      continue;
    }

    if (currentCue) {
      currentCue.text += ` ${line}`;
    }
  }

  saveCurrent();
  return cues;
}

function makeUntimedCues(source: string): Cue[] {
  const text = cleanText(source.replace(/^\s*\d+\s*$/gm, ""));
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [];
  let elapsed = 0;

  return sentences
    .map(cleanText)
    .filter(Boolean)
    .map((sentence) => {
      const startSeconds = elapsed;
      elapsed += Math.max(2, wordsIn(sentence) / 2.5);
      return { startSeconds, endSeconds: elapsed, text: sentence };
    });
}

function groupCues(cues: Cue[]): Cue[] {
  const groups: Cue[] = [];
  let current: Cue[] = [];

  const saveGroup = () => {
    if (!current.length) return;
    groups.push({
      startSeconds: current[0].startSeconds,
      endSeconds: current[current.length - 1].endSeconds,
      text: current.map((cue) => cue.text).join(" "),
    });
    current = [];
  };

  for (const cue of cues) {
    const previous = current[current.length - 1];
    const gap = previous ? cue.startSeconds - previous.endSeconds : 0;
    const currentDuration = previous
      ? previous.endSeconds - current[0].startSeconds
      : 0;
    const currentWords = wordsIn(current.map((item) => item.text).join(" "));

    if (
      current.length &&
      (gap > 8 || currentDuration >= 55 || currentWords >= 85)
    ) {
      saveGroup();
    }

    current.push(cue);
    const duration = cue.endSeconds - current[0].startSeconds;
    const wordCount = wordsIn(current.map((item) => item.text).join(" "));
    if (duration >= 25 && wordCount >= 30) {
      saveGroup();
    }
  }

  saveGroup();
  return groups;
}

function scoreMoment(text: string, duration: number): number {
  const normalized = text.toLowerCase();
  const foundHooks = hookWords.filter((word) =>
    new RegExp(`\\b${word}\\b`, "i").test(normalized),
  ).length;
  const wordCount = wordsIn(text);
  let score = 48;

  score += Math.min(foundHooks, 4) * 7;
  if (wordCount >= 25 && wordCount <= 90) score += 12;
  else if (wordCount >= 15) score += 5;
  if (duration >= 20 && duration <= 60) score += 8;
  if (/[?!]/.test(text)) score += 6;
  if (/\b\d+\b/.test(text)) score += 4;

  return Math.min(98, score);
}

function formatTitle(text: string): string {
  const firstSentence = text.split(/[.!?]/)[0]?.trim() ?? text.trim();
  const words = firstSentence.split(/\s+/);
  const title = words.slice(0, 9).join(" ");
  return title.length < firstSentence.length ? `${title}…` : title;
}

export function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainder = total % 60;

  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`
    : `${minutes}:${String(remainder).padStart(2, "0")}`;
}

export function analyzeTranscript(source: string): ClipSuggestion[] {
  if (!source.trim()) {
    throw new Error("Paste a transcript or captions before analyzing.");
  }

  const timedCues = parseTimedCues(source);
  const cues = timedCues.length ? timedCues : makeUntimedCues(source);
  const suggestions = groupCues(cues)
    .filter((cue) => wordsIn(cue.text) >= 12)
    .map((cue) => ({
      title: formatTitle(cue.text),
      text: cue.text,
      startSeconds: cue.startSeconds,
      endSeconds: cue.endSeconds,
      score: scoreMoment(cue.text, cue.endSeconds - cue.startSeconds),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  if (!suggestions.length) {
    throw new Error("Add a longer transcript with at least a few complete sentences.");
  }

  return suggestions;
}
