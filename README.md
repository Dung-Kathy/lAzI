# lAzI — Voice Study Companion

Ask questions about any lecture video by voice. lAzI pauses the video, answers aloud (and in a
small card over the player), and saves timestamped notes you can review later — without ever
leaving the video.

## Repo layout

```
Projects/
├── extension/   Chrome extension (MV3, React + Vite + Tailwind, Zustand)
│   ├── src/content/     floating bubble + answer card (shadow DOM overlay)
│   ├── src/background/  keyboard shortcut + side panel routing
│   ├── src/popup/       status & settings popup
│   └── src/sidepanel/   notes dashboard
├── backend/     Fastify API (Claude Q&A, Deepgram/OpenAI STT, ElevenLabs/OpenAI TTS)
│   └── src/db/schema.sql   Supabase schema (optional)
├── shared/      Types shared by both
└── .env.local   API keys (never committed)
```

## Setup

Requires Node.js 20+.

```sh
cd Projects
npm install
```

### 1. API keys

Fill in [.env.local](.env.local). Everything is optional — missing services fall back gracefully:

| Key | Service | Without it |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Claude (answers) | mock answers |
| `DEEPGRAM_API_KEY` or `OPENAI_API_KEY` | speech-to-text | mock transcription |
| `ELEVENLABS_API_KEY` or `OPENAI_API_KEY` | text-to-speech | text-only answers |
| `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` | cloud note storage | local `backend/data/db.json` |

For Supabase, run [backend/src/db/schema.sql](backend/src/db/schema.sql) in the SQL editor first.

### 2. Run the backend

```sh
npm run dev        # -> http://localhost:8787
```

### 3. Build & load the extension

```sh
npm run build      # writes extension/dist
```

Then in Chrome: `chrome://extensions` → enable **Developer mode** → **Load unpacked** →
select `Projects/extension/dist`.

## Using it

1. Open any page with a video (YouTube, Coursera, Udemy, …). A small blue bubble appears.
2. Press **Alt+Space** (or click the bubble). The video pauses and lAzI listens.
3. Ask your question, then click the bubble again to stop. The answer appears in a card and is
   spoken aloud.
4. Click **Save note** — or say **“note that down”** as your next question — to store a
   timestamped markdown note.
5. Open the extension popup → **Open notes dashboard** to review, copy, or delete notes.

You can also type questions in the answer card, useful when a microphone isn't available.

### Transcript grounding

lAzI grounds answers in the captions it can see: standard HTML5 text tracks, or YouTube's
rendered caption text. **Turn captions on** in the player for the best answers; without them
lAzI still answers from the video title and general knowledge.

## Privacy

- Voice clips are processed in memory for transcription and discarded — never written to disk.
- Nothing is saved unless you explicitly save a note.
- All keys live in `.env.local` on your machine; the extension only talks to your own backend.

## Roadmap (from the PRD)

- Notion / Google Docs / Obsidian export
- Official platform transcript adapters (YouTube timedtext, Coursera API)
- Screenshot/slide analysis (multimodal)
- Wake-word activation and automatic concept tagging
