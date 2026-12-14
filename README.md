# BRITUME

BRITUME is an offline-first React application foundation. This first build includes working browser camera capture, video recording, local media/post storage, likes, comments, local chat, search, profile settings, and dark/light themes.

## Requirements
- Node.js 18 or newer
- npm
- A modern browser with camera/microphone support for capture

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite. Camera access requires localhost or HTTPS and permission from the browser.

## Build
```bash
npm run build
npm run preview
```

## What works now
- Photo capture from the live camera stream
- Video recording using MediaRecorder where supported
- Front/back camera switching where the device exposes both
- Camera resolution selection (device/browser support varies)
- Captured media preview and saving into IndexedDB
- Publishing local posts with captions
- Feed, likes, comments and local search
- Local-only chat messages and conversation list
- Dark/light theme preference

## Important limitations before backend integration
This is a real local application, but it is not yet a multi-user network service:
- Posts, media, comments, likes and chats are stored in this browser/device only.
- Clearing browser site data may delete locally stored content.
- Chat messages do not reach another person.
- News is not fetched from live publishers.
- No account registration, cloud sync, push notifications, or cross-device identity yet.
- Camera controls depend on browser, operating system and hardware. Manual ISO/shutter/focus controls generally require a native Android camera implementation (for example CameraX) and compatible hardware.

## Next phases
1. Connect Supabase Auth, Postgres, Storage and Realtime.
2. Add server-side authorization and moderation/reporting tools.
3. Add native Android CameraX integration for professional camera controls.
4. Add a licensed news/content provider and publisher attribution.
5. Package Android with Capacitor after the web app is stable.

Never put Supabase service-role keys or other private credentials in frontend code.
