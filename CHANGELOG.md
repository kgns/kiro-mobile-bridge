# Changelog

All notable changes to this project will be documented in this file.

## 2026-11-27

- fix: chat jumped to the top on every update in some chats
  - The "session history view" check matched any class containing "history", including Kiro's file icons for files such as `change_history.py`. It now matches only Kiro's history view (`.session-history`, `.session-history-list`), on the phone and in the server-side capture.
- feat: long chats show the latest 4 turns, with a **Show earlier turns** button
  - The server cuts older turns from the copy it sends; each tap adds 4 more (`POST /earlier-turns/:id`) and the view stays on the message you were reading.
  - Kiro's own "Load earlier messages" comes back once every loaded turn is shown. Switching to another chat starts from 4 turns again.
  - Click targeting is unaffected: turns are cut after the per-element click references are stamped.
- perf: much less work on the phone per update
  - The mobile-only cleanup (hiding Revert/Restore/Trust buttons and similar) runs on the parsed snapshot before it is merged into the page, without reading the text of every element.
  - Turns are matched by their id when merging, so new prompts and earlier turns no longer rewrite every message; switching chats replaces the page instead of merging two unrelated conversations.
  - Updates render at most once per second and are skipped while the page is hidden, with one refresh when it is shown again.
  - Kiro's hidden session-loading overlay no longer runs its animations forever.
  - Snapshot and CSS responses are gzipped.
- perf: much less work in Kiro
  - No polling while no phone is connected; discovery runs right away when a phone connects and no Kiro window is known yet.
  - A watcher inside Kiro's chat page counts DOM changes, so polls copy the chat only when it changed (plus a safety copy every 10s).
  - Active polling interval 200ms -> 500ms (the phone renders at most once per second anyway).
- feat: `CDP_PORTS` environment variable to choose which ports are scanned for Kiro
- feat: opt-in profiling with `--perf` (server) and `?perf=1` (phone)
- fix: chat input focus listeners were added again on every render
- docs: enable Kiro's debugging port permanently through `argv.json` instead of launching Kiro from a terminal
- docs: configuration and profiling sections, and an example systemd user service (`examples/systemd/kiro-mobile-bridge.service`)

## 2026-07-21

- change: make the OTP access code reusable for the life of the server
  - Removed the single-use restriction, so a device can reconnect by entering the code again after its browser is closed and reopened.
  - The code can now authenticate more than one device; rate limiting on failed attempts is unchanged.
  - Restarting the server still rotates the code and invalidates existing sessions.

## 2026-02-15

- feat: enhance OTP authentication with rate limiting and lockout mechanism
- feat: implement OTP authentication for secure access
- - Added OTP authentication middleware to generate and verify a single-use 6-digit code on server startup.
- - Updated README to include authentication instructions and access code display.
- - Modified server to handle authentication routes and session management.
- - Enhanced client-side error handling for unauthorized access.
- - Introduced rate limiting for failed OTP attempts to improve security.
- - Updated constants for OTP settings.

## 2026-01-26

- Update CHANGELOG with recent improvements and fixes
- Improve mobile bridge UI responsiveness and fix update blocking
- Reduce snapshot polling intervals (300ms -> 200ms active, 1000ms -> 800ms idle)
- Add multiple rapid refreshes after sending messages (100ms, 300ms, 600ms, 1000ms)
- Fix isRendering flag getting stuck and blocking all UI updates
  - Add try-catch blocks with finally to ensure flag always resets
  - Add 2-second safety timeout to force-reset if stuck
- Fix double message issue by skipping send buttons in global click handler
- Remove manual input clearing to prevent race conditions with server-side injection
- Reduce message rate limit from 1000ms to 500ms

## 2026-01-25

- chore: bump version to 1.0.18 [skip ci]
- chore: bump version to 1.0.17 [skip ci]
- Update CHANGELOG.md
- chore: bump version to 1.0.15 [skip ci]
- fix: Improve file handling and editor snapshot capture
- Enhance file path cleaning in openFileInEditor() to handle quotes, markdown headers, and list markers
- Improve editor info banner styling with gradient background and warning icon
- Add file completion indicator showing "✓ Complete file" when full file is displayed
- Enhance line number display with better formatting and line count information
- Add error logging for failed file read operations
- Improve code comments and formatting for better maintainability

## 2026-01-24

- docs: Add Linux firewall troubleshooting guide and improve server output
- Add comprehensive Linux firewall troubleshooting section to README with UFW and iptables examples
- Improve server startup output formatting with consistent separator line length
- chore(server): Remove version tag and clean up formatting
- chore: add version tag to server.js
- chore: Remove unused import in click service

## 2026-01-23

- ci(release): Improve commit message handling in changelog generation
- fix(ui): Fix send button not clickable on mobile interface
- fix(ui): Remove placeholder text overlap in chat input
- fix(ui): Hide model descriptions in dropdown menu for cleaner UI
- feat(ui): Add support for ProseMirror/TipTap editor (in addition to Lexical)
- fix(server): Remove placeholder elements from captured HTML snapshots
- fix(client): Detect send button by data-variant="submit" attribute
- fix(client): Support codicon icon fonts (not just SVG icons)
- docs: Remove terminal panel references and add MIT license
- Simplify product description to focus on chat, files, and editor panels
- Add MIT License file for project
- Initial release
- Mobile web interface for monitoring Kiro IDE agent sessions
- Real-time chat, files, and editor panels
- WebSocket-based live updates
- Auto-discovery of Kiro instances on ports 9000-9003
