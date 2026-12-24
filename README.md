# ClipAI

Web app prototype for finding promising clip moments from pasted video captions.
The current analyzer uses local text heuristics; it does not call an AI service or
render video files.

## Development

```bash
npm install
npm run dev
```

## Find clip moments

Paste plain transcript text, timestamped lines like `[00:12:34] ...`, or WebVTT/SRT
captions into the analyzer. It ranks transcript excerpts and returns suggested
timecodes. Use **Copy timecodes** to copy a suggested range.

## Install on Android

Deploy the app to an HTTPS URL, open it in Chrome on Android, then use the browser
menu and select **Install app** or **Add to Home screen**.
