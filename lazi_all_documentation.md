# lAzI

## Project Description
i want to build like a voice integrated thing when u watch a video oof a lecture you can ask question about notion or things related and its gonna answer you like a chat or explain to u by voice and then u can also tell it to mark down that part of the lecture and write down the explanation in a note and it can be used with videos on all platform youtube coursera,... the user just have to turn on the app idk how give url or what? u tell me the best way then its gonna detect our voice when we ask a question then it stops the video and answer by voice while also have like a lil pop up to have the answer in text and if we say note it dow its gonna note down in a file that we can later access in the app 
the ux ui must be simplicist and user friendly 

## Product Requirements Document
# Product Requirements Document (PRD): lAzI

## 1. Executive Summary
lAzI is a browser-based, voice-integrated AI study companion designed to enhance video-based learning. It enables users to ask questions, receive audio/text explanations, and generate timestamped notes without leaving their video player. By focusing on a "floating overlay" experience, lAzI removes the friction of switching between browser tabs and note-taking apps.

## 2. Project Goals
- Simplify the learning process for students and casual viewers.
- Eliminate context switching between video content and external note-taking tools.
- Provide real-time, context-aware AI assistance via voice.
- Maintain a non-intrusive, "minimalist" user interface.
- Achieve a "one-click/one-command" flow for capturing complex lecture information.

## 3. Target Audience
- University students navigating complex digital course content.
- Lifelong learners watching educational series or tutorials.
- Casual viewers who want to document insights from video content efficiently.

## 4. User Interaction Model
- **Primary Interface:** A draggable, floating bubble overlay on the video player.
- **Trigger:** Push-to-talk (Shortcut: `Alt+Space` or button click).
- **Flow:**
    1. User triggers assistant.
    2. Video automatically pauses.
    3. User asks a question; AI processes question + context (transcript/page metadata).
    4. AI provides response in a compact popup (text + audio synthesis).
    5. User opts to "Save note" or "Resume video."
- **Review:** Optional side-panel for managing history, full notes, and exported data.

## 5. Functional Requirements
### 5.1 Browser Extension (Desktop)
- **DOM Integration:** Detect active HTML5 video tags, retrieve video title, URL, and current timestamp.
- **Player Control:** Capability to programmatically pause and resume playback.
- **Overlay UI:** Lightweight, non-blocking interface for answer display.

### 5.2 Voice & AI Engine
- **Voice-to-Text (STT):** High-accuracy transcription of user questions.
- **Context Management:** 
    - Priority 1: Fetch current timestamp-relevant transcript window (approx. 1-3 minutes).
    - Priority 2: Fallback to short audio segment transcription.
    - Future: Support for OCR/frame analysis.
- **AI Logic:** LLM-based reasoning for clear, concise, pedagogical explanations.
- **Text-to-Speech (TTS):** Natural sounding audio output for AI answers.

### 5.3 Note Management
- **Structured Storage:** Automatically group notes by video URL/Title.
- **Format:** Markdown-based notes including timestamp, user question, AI response, and key takeaway.
- **Action:** Manual "Save" triggered by user input ("Note this down") or UI click.

## 6. Technical Specifications
- **Architecture:** Browser-based extension with a backend API for AI processing.
- **Latency Targets:**
    - Detection/Pause: < 1 second.
    - AI Response: 2–5 seconds.
- **Platform Strategy:** Start with YouTube (native transcript support), then expand to Coursera, Udemy, etc., via modular adapters.
- **Model Choice:** Model-agnostic backend (e.g., GPT-4o or Claude) to allow for swapping based on performance/cost.

## 7. Data Privacy & Security
- **Recording Policy:** No permanent storage of raw audio files. Audio is processed for transcription and deleted immediately.
- **User Control:** Data is only saved upon explicit user intent (button click or specific command).
- **Transparency:** Clear, accessible privacy settings; local storage for offline note access with optional cloud sync.
- **Permissions:** Minimalistic approach; requesting only necessary browser permissions (tabs, storage, activeTab).

## 8. Roadmap & MVP Goals
### Phase 1 (MVP)
- Functional Chrome Extension.
- YouTube integration.
- Push-to-talk voice functionality.
- Floating answer card with text/audio response.
- Internal database for note saving.
- Simple review dashboard.

### Phase 2 (Future)
- Notion/Google Docs/Obsidian export.
- Support for additional platforms (Coursera/Udemy/etc.).
- Screenshot/Slide analysis (multimodal capabilities).
- "Wake word" activation (optional).
- Automated concept tagging.

## 9. UX/UI Philosophy
- **Overlay-First:** Keep the user focused on the video; avoid large modal popups.
- **Simplicity:** The interface should feel like an extension of the browser, not a separate desktop application.
- **Non-Blocking:** Answers should be dismissible or auto-collapsible to prioritize the viewing experience.

## Technology Stack
TECHSTACK: lAzI

1. OVERVIEW
The lAzI tech stack is designed for a browser-first, low-latency experience. It prioritizes rapid DOM interaction, seamless audio processing, and reliable context management for educational video platforms.

2. BROWSER EXTENSION CORE
- Framework: React (for UI components in the overlay/side-panel).
- Architecture: W3C WebExtensions API.
- Language: TypeScript (to ensure type safety across injected scripts and background services).
- Styling: Tailwind CSS (for building the minimalist, overlay-first UI with scoped styles).
- State Management: Zustand (lightweight, efficient state synchronization between the popup, background script, and side-panel).

3. BACKEND & API SERVICES
- Runtime: Node.js with Fastify (for high-performance, low-overhead API endpoints).
- Database: Supabase (PostgreSQL + Auth).
    - Justification: Provides built-in authentication, real-time data syncing, and a simple interface for storing structured notes, lecture history, and user profiles.
- Database Schema: Relational (users, notes, video_metadata, lecture_history).

4. AI & MACHINE LEARNING PIPELINE
- Voice-to-Text (STT): OpenAI Whisper (via API) or Deepgram (for lower latency).
    - Justification: Deepgram is preferred for the MVP to keep the "under 1-second" detection/transcription goal attainable.
- Text-to-Speech (TTS): ElevenLabs (Conversational AI voice models).
    - Justification: High-quality, natural-sounding voice output essential for the "tutor" experience.
- Reasoning LLM: OpenAI GPT-4o-mini or Claude 3.5 Sonnet.
    - Justification: GPT-4o-mini offers the best balance of speed and reasoning accuracy for quick lecture explanations; Claude 3.5 provides superior nuance for complex academic topics.

5. VIDEO & DOM INTEGRATION
- DOM Access: Standard browser `HTMLVideoElement` API.
    - Justification: Universal access to `currentTime`, `play()`, and `pause()` across standard players (YouTube, Coursera, etc.).
- Transcript Fetching: 
    - YouTube: Third-party API wrappers (e.g., youtube-transcript-api) or custom content-script DOM scrapers.
    - Universal: DOM-based subtitle extraction or, as a fallback, MediaRecorder API to capture short audio snippets for local processing.

6. DATA & INTEGRATION
- Formatting: Markdown (via Remark.js).
    - Justification: Native Markdown support allows for clean, structured note storage that can be easily parsed for future exports (Notion/Obsidian).
- External Integrations (Roadmap): Notion API (for direct syncing of generated markdown).

7. INFRASTRUCTURE & PERFORMANCE
- Deployment: Vercel (for the web app dashboard and API hosting).
- Caching: LocalStorage / IndexedDB (for offline-first note drafting and UI state persistence).
- Privacy: No-logging policy for raw audio; all audio is streamed to the transcription service and discarded post-processing.

8. JUSTIFICATION SUMMARY
- Why TypeScript? Critical for maintaining consistent data structures between the browser extension's content scripts and the server.
- Why Supabase? Eliminates the need for custom auth and real-time backend boilerplate, perfect for a fast-paced hackathon/MVP build.
- Why "Overlay-first"? Using a React-based Shadow DOM injection allows lAzI to overlay content on any video player without interference from host-site CSS."

## Project Structure
# PROJECTSTRUCTURE: lAzI

## Overview
lAzI is a modular Chrome extension designed to transform video-based learning into an interactive, documented experience. The project follows a "Controller-View-Service" pattern to ensure the browser extension handles DOM manipulation efficiently while the backend manages heavy AI processing and data persistence.

## Directory Structure

/lAzI-root
├── /extension              # Chrome Extension source code
│   ├── /manifest.json      # Extension configuration and permissions
│   ├── /assets             # Icons, CSS, and UI component styles
│   ├── /scripts            # Logic layer
│   │   ├── content.js      # DOM interaction (injects UI, pauses video, reads timestamps)
│   │   ├── background.js   # Orchestrator (message passing, API communication)
│   │   └── popup.js        # Logic for the optional sidebar/settings panel
│   └── /components         # UI components (Floating button, Answer card)
├── /backend                # Node.js/Python server (AI API integration)
│   ├── /api                # API endpoints for questions and note saving
│   ├── /services           # Core modules
│   │   ├── transcription.js# Voice-to-text processing (Whisper)
│   │   ├── llm-client.js   # Logic for context-windowing (Transcript + Query)
│   │   └── tts-engine.js   # Text-to-speech for audible answers
│   └── /db                 # Database schema (PostgreSQL/Supabase)
│       └── /models         # Tables for Notes, History, and Users
├── /shared                 # Shared interfaces and utility functions
├── /docs                   # Technical documentation and API specs
└── /dist                   # Bundled production builds

## Key Component Explanations

### 1. Extension (The "Eyes and Hands")
* **content.js**: Acts as the interface with the host video page. It performs platform-specific DOM queries to find the video element, retrieve the current `currentTime` (timestamp), and fetch raw transcript data from the page's accessibility hooks or subtitles.
* **background.js**: The event-driven mediator. It listens for the `Alt + Space` trigger or button clicks, manages the asynchronous communication between the browser and the backend, and handles the "resume/pause" commands sent to the active tab.
* **Floating UI**: A lightweight, shadow-DOM based overlay to ensure the extension's CSS does not conflict with website styling.

### 2. Backend (The "Brain")
* **Context Manager**: A logic layer that receives the `[Timestamp, VideoID, UserQuery]` triplet. It fetches the specific 3-minute transcript window and synthesizes the context for the LLM.
* **Transcription Service**: A specialized pipeline that processes incoming audio blobs. It is strictly ephemeral; audio data is deleted immediately following a successful text conversion.
* **Note Orchestrator**: Manages the structured storage of notes. It converts the AI's explanation into Markdown and links it to the user's specific video history, ensuring it is ready for future export.

### 3. Database (The "Memory")
* **Notes Table**: A relational structure storing metadata (Lecture Title, Source URL, Timestamp) and the generated Q&A content.
* **Session History**: Temporary logs used for follow-up conversational context (maintaining chat state within a single lecture session).

## Data Flow
1. **Trigger**: User hits `Alt + Space` (Content Script).
2. **Capture**: Audio is sent to `/backend/transcription` (Background Script).
3. **Synthesis**: The Backend queries the LLM with the transcribed question + relevant transcript chunk.
4. **Response**: AI returns a JSON payload containing the text explanation and a synthesized audio stream.
5. **Display/Interaction**: Content script displays the floating card. User clicks "Note this down" -> Backend triggers database write.
6. **Persist**: Note stored in PostgreSQL/Supabase, available for future review in the browser extension's side-panel.

## Technology Stack
* **Browser**: Chrome Extension Manifest V3.
* **Frontend**: Vanilla JS/TypeScript for performance and minimal footprint.
* **Backend**: Node.js/Express or FastAPI.
* **AI/NLP**: OpenAI API (GPT-4o), Whisper (Transcription), and TTS-1 (Voice).
* **Storage**: Supabase/PostgreSQL for structured note storage.

## Database Schema Design
# SCHEMADESIGN: lAzI Database Schema

The lAzI data model is designed to support a hierarchy centered on the user, their viewing sessions (lectures), and the specific interactions (questions/notes) generated during those sessions.

## 1. Core Entities

### User
Stores account-level information and integration preferences.
- `user_id` (UUID, PK)
- `email` (String, Unique)
- `created_at` (Timestamp)
- `settings` (JSONB): Stores user preferences (e.g., auto-resume toggle, TTS voice settings, Notion API keys).

### Lecture (Source Material)
Represents a video being watched. By grouping by URL, we can aggregate notes from different sessions for the same video.
- `lecture_id` (UUID, PK)
- `user_id` (FK to User)
- `video_url` (String, Indexed)
- `video_title` (String)
- `platform` (String): e.g., 'youtube', 'coursera'.
- `created_at` (Timestamp)

### Interaction (Questions & AI Answers)
Stores the transient conversation history for a specific lecture.
- `interaction_id` (UUID, PK)
- `lecture_id` (FK to Lecture)
- `timestamp` (Float): Seconds into the video where the question occurred.
- `user_question` (Text)
- `ai_answer` (Text): The raw explanation.
- `audio_ref` (String): Optional URL to ephemeral voice response storage (if cloud-cached).
- `created_at` (Timestamp)

### SavedNote
Notes explicitly marked for saving by the user.
- `note_id` (UUID, PK)
- `interaction_id` (FK to Interaction, Nullable)
- `lecture_id` (FK to Lecture)
- `note_content` (Text): The final formatted Markdown.
- `timestamp` (Float)
- `tags` (Array of Strings)
- `is_synced` (Boolean): Status for Notion/Google Docs integration.
- `created_at` (Timestamp)

## 2. Relationships
- **User -> Lectures**: One-to-Many.
- **Lecture -> Interactions**: One-to-Many.
- **Interaction -> SavedNote**: One-to-One (Optional).
- **Lecture -> SavedNote**: One-to-Many (A single lecture can contain multiple saved notes).

## 3. Data Structure Logic
- **JSONB Usage**: Used in the `settings` and `metadata` fields to allow for schema flexibility as we add new platform adapters or third-party export destinations.
- **Indexing**: 
    - `video_url` is indexed to allow quick lookups when the browser extension detects a URL change.
    - `user_id` is indexed across all tables to ensure fast dashboard rendering.
- **Ephemeral Data Policy**: 
    - No raw voice recordings are stored in the database.
    - `Interaction` entries are considered "session history" and can be purged after a set TTL (Time-To-Live) if the user does not save them as a note.

## 4. Example Data Flow (JSON Representation of a Note)
```json
{
  "lecture_title": "Introduction to Backpropagation",
  "source_url": "https://youtube.com/watch?v=example",
  "saved_at": "2023-10-27T10:00:00Z",
  "content": {
    "timestamp": 763.5,
    "question": "Why do we use the chain rule here?",
    "answer": "We use the chain rule to calculate gradients through layers...",
    "markdown": "# 12:43 — Backpropagation
**Question:** Why do we use the chain rule here?
**Explanation:** ..."
  }
}
```

## 5. Scalability Considerations
- **Partitioning**: If the database grows, `SavedNote` and `Interaction` tables can be partitioned by `user_id` or `created_at` to maintain high performance.
- **Foreign Keys**: All foreign key relationships are enforced to maintain data integrity between the browser extension's local state and the cloud backend.

## User Flow
# USERFLOW: lAzI Assistant

## 1. Interaction Model Overview
The lAzI user flow is built on the "Overlay-First, Side-Panel Optional" philosophy. The assistant acts as a persistent, non-intrusive layer above the browser’s video player, ensuring the user remains in the learning context without needing to switch tabs or windows.

## 2. Core User Journeys

### Journey A: The "Ask & Learn" Flow (Primary)
1. **Trigger:** User encounters a difficult concept while watching a video (e.g., YouTube, Coursera). 
2. **Activation:** User initiates voice input via keyboard shortcut (`Alt + Space`) or clicks the floating lAzI bubble.
3. **Capture:** The browser extension detects the active video element. The video pauses immediately. A visual "Listening" state appears on the bubble.
4. **Context Injection:** The extension extracts:
   - Current video URL and title.
   - Current playback timestamp.
   - Relevant transcript window (e.g., -90s to +30s around timestamp).
5. **Processing:** Voice input is transcribed to text. Query + Context are sent to the AI.
6. **Delivery:** The floating bubble expands into a compact Answer Card. The AI provides a concise, text-based explanation and triggers a natural-sounding voice summary.
7. **Resolution:** User reviews the answer. The card provides three quick-action buttons: "Save Note," "Expand for Detail," and "Resume Video."

### Journey B: The "Note It Down" Flow
1. **Trigger:** During the Answer Card display, the user says "Note this down" or clicks the "Save Note" button.
2. **Processing:** The extension grabs the current "Question-Answer" pair, the timestamp, and the video metadata.
3. **Feedback:** A brief, subtle animation (e.g., the bubble glows or pulses) confirms the note was captured locally.
4. **Storage:** The data is pushed to the lAzI database, formatted as structured Markdown, and appended to the relevant lecture file.

### Journey C: The "Review & Manage" Flow
1. **Access:** User clicks the lAzI extension icon to open the full-screen dashboard/sidebar.
2. **Navigation:** User views a list of lectures. Clicking a lecture expands it to show all timestamped, saved Q&A notes.
3. **Action:** User can copy the Markdown content, delete entries, or export the structured notes to integrated platforms (Notion, Google Docs).

## 3. UI/UX Component Specifications

### Floating Bubble (Minimized State)
- **Appearance:** A small, draggable circular icon (e.g., 40x40px) positioned on the edge of the video player.
- **Behavior:** Semi-transparent, stays active across different video platforms. Draggable to any position on the screen to avoid covering crucial content.

### Answer Card (Expanded State)
- **Design:** Compact card (approx. 300x400px), high contrast for readability.
- **Components:**
  - **Text Output:** A scrollable text area for the explanation.
  - **Timestamp Link:** A clickable link that re-navigates the video to the specific moment the question was asked.
  - **Action Bar:** "Save Note," "Speak Again" (Audio replay), and "Dismiss" (Close card/Resume video).
- **Auto-Collapse:** If no interaction occurs for 10 seconds, the card collapses back into the floating bubble.

### Interaction Patterns
- **Audio/Voice:** Push-to-Talk (PTT) to prevent accidental recording in public environments. 
- **Latency Handling:** While the AI is processing, the bubble displays a "Thinking..." state, preventing the user from feeling the app has frozen.
- **Non-Blocking:** The UI is designed to never occupy the center of the video viewport, ensuring the lecture visuals remain visible.

## 4. Technical Logic for Platform Detection
- **Initial Load:** Extension checks for the presence of standard HTML5 video elements (video tag).
- **Metadata Extraction:** 
  - For YouTube: Access `document.title` and `yt-player` API for precise playback timing.
  - For generic platforms (Coursera/Udemy): Fallback to `video.currentTime` and page `URL` metadata.
- **Transcription Logic:** 
  - Level 1: Fetch VTT/SRT from DOM if accessible.
  - Level 2: Capture 30 seconds of audio buffer around the current timestamp and use an STT model for context if captions are unavailable.

## 5. Data Privacy Safeguards
- **Audio Handling:** Raw audio is processed in memory (RAM) for transcription and deleted immediately upon request completion. No voice files are stored on server-side databases.
- **Explicit Save:** No information is saved to the user's permanent "Notes" list unless the "Save Note" trigger is explicitly engaged.
- **Local Cache:** Saved notes are cached in the local browser extension storage for immediate access, then synced to the secure lAzI cloud backend.

## Styling Guidelines
# STYLING & DESIGN SYSTEM: lAzI

## 1. DESIGN PHILOSOPHY
The lAzI interface prioritizes "invisible utility." As a browser-based companion, the UI must exist in harmony with the host platform (YouTube, Coursera, etc.) rather than competing with it. Our design language centers on:
- **Non-Obtrusive Presence:** Everything starts as a lightweight, semi-transparent bubble to preserve screen real estate.
- **Contextual Awareness:** The interface changes state based on the user's intent—minimized for passive viewing, expanded for active learning.
- **Flow State Retention:** Interaction patterns are designed to minimize "context switching." The user never leaves the video; the assistant comes to them.

## 2. COLOR PALETTE
We utilize a monochromatic base with a single, high-contrast "Action" color to denote AI activity.
- **Primary Action (lAzI Blue):** #3B82F6 (Used for voice activation, note confirmation, and active state highlights).
- **Surface Background:** #FFFFFF (White, with 95% opacity for popups to maintain depth).
- **Secondary Background:** #F8FAFC (Soft grey for side-panel sections).
- **Text (Primary):** #1E293B (Deep Slate for readability).
- **Text (Secondary):** #64748B (Muted Slate for metadata and timestamps).
- **Feedback/Accent:** #10B981 (Success Green for "Note Saved" confirmations).
- **Surface Shadow:** 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06).

## 3. TYPOGRAPHY
We prioritize clean, sans-serif fonts that are readable at small scales.
- **Font Family:** "Inter", sans-serif (System default fallback).
- **Hierarchy:**
  - **Body:** 14px, Regular, #1E293B (Ideal for answer cards).
  - **Headers:** 16px, Semi-Bold, #0F172A (For section titles in the side-panel).
  - **Timestamps:** 12px, Monospaced (Inter UI), #64748B.
  - **Interaction Labels:** 12px, Medium, #3B82F6.

## 4. UI/UX COMPONENTS
### A. The Floating Bubble
- **State 1 (Idle):** 40px diameter circle. Low opacity (0.7). Draggable.
- **State 2 (Listening):** Pulse animation using #3B82F6, 2px border width.
- **State 3 (Active/Responding):** Transitions smoothly into a 320px x 200px (approx) card.

### B. The Answer Card (Popup)
- **Geometry:** Rounded corners (12px radius) for a modern, approachable feel.
- **Placement:** Bottom-right corner by default, avoiding primary video playback controls.
- **Components:**
  - **Header:** Timestamp + "Ask a question" status.
  - **Content:** Scrolling container for AI text.
  - **Footer:** Action row (Save Note icon, Resume Video, Expand to Side Panel).

### C. The Side-Panel
- **Placement:** Right-hand side, pushing video content to the left.
- **Width:** 350px fixed.
- **Internal Layout:** 
  - Tabs: [History] [Saved Notes].
  - Note Entry: Rich-text display of markdown notes with Edit functionality.

## 5. UI/UX PRINCIPLES
1. **The "Non-Blocking" Rule:** The popup must never obscure the center of the video frame or critical interactive elements like subtitles.
2. **Visual Hierarchy:** The AI response text should be highly readable, with bullet points and bolding used to break up dense explanations.
3. **Implicit Feedback:** When a user says "note this down," provide immediate visual feedback (e.g., a subtle green pulse or a "Checkmark" animation) to confirm the intent was captured without requiring a click.
4. **Motion Design:** All transitions—from bubble to card—should use "ease-out" timing (200ms) to ensure the assistant feels like a native part of the browser rather than an external injection.
5. **Accessibility:** Ensure all color combinations pass WCAG AA standards. Include keyboard shortcut toggles (`Alt + Space`) as a primary access method to ensure the app is usable by all.
