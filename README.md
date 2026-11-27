# Kiro Mobile Bridge

A lightweight mobile interface that lets you monitor and control Kiro IDE agent sessions from your phone over LAN, with a live preview of chat, tasks, and code via Chrome DevTools Protocol.

<img width="1829" height="1065" alt="Untitled design (4)" src="https://github.com/user-attachments/assets/d548c43b-4501-4d66-aed7-ad021a44f9cb" />


## Features

- 📱 Mobile-optimized web interface with tab navigation
- 🔑 **OTP Authentication** - 6-digit access code generated on server startup
- 💬 **Chat** - View and send messages to Kiro's agent
- 📎 **Image Attachments** - Attach single or multiple images from your phone's camera/gallery directly into Kiro's chat
- 📝 **Code** - Browse file explorer and view files with syntax highlighting
- 📋 **Tasks** - View and navigate Kiro spec task files
- 🔄 Real-time updates via WebSocket with adaptive polling
- 🔋 **Light on the phone** - Long chats show the latest turns (tap **Show earlier turns** for more), updates render at most once per second and pause while the tab is in the background
- 🛡️ **Crash-resistant** - Server stays alive through CDP disconnects, network drops, and Kiro reloads

## Prerequisites

- **Node.js** 18+ (uses ES modules)
- **Kiro IDE** 

## Quick Start

### 1. Open your target project on Kiro and then close Kiro.
The bridge needs an workspace session to detect and connect to.

### 2. Enable Kiro's debugging port (CDP)

The bridge talks to Kiro over the Chrome DevTools Protocol, so Kiro needs a remote debugging port. Pick one of these:

**Option A: Set it permanently in `argv.json` (recommended)**

Kiro reads permanent launch arguments from `argv.json` in its user folder, so the port is open however Kiro is started (Start menu, taskbar, Dock, file associations):

| OS | File |
|----|------|
| Windows | `%USERPROFILE%\.kiro\argv.json` |
| macOS / Linux | `~/.kiro/argv.json` |

Add this line inside the existing `{ ... }` (keep the other entries), then fully quit and reopen Kiro:

```jsonc
	"remote-debugging-port": "9000",
```

The value is a string. Any port from the list the bridge scans works (see [Configuration](#configuration)). Remove the line to turn it off again.

**Option B: Start Kiro from a terminal**

```bash
kiro --remote-debugging-port=9000
```

This only applies to that launch.

### 3. Run with npx (Recommended)

Start the bridge server inside the Kiro terminal 

```bash
npx github:kgns/kiro-mobile-bridge
```

#### Alternative: Clone and Run

```bash
git clone https://github.com/kgns/kiro-mobile-bridge.git
cd kiro-mobile-bridge
npm install
npm start
```

You'll see output like:

```
Kiro Mobile Bridge
─────────────────────
Local:   http://localhost:3050
Network: http://192.168.16.106:3050

🔑 Access Code: 847291

Enter this code on your device to connect.
```

### 4. Open on Your Phone

1. Make sure your phone is on the **same WiFi network** as your computer
2. Open the **Network URL** (e.g., `http://192.168.1.100:3050`) in your phone's browser
3. Enter the **6-digit access code** shown in the terminal
4. The interface will connect and show your Kiro session
5. Use the tabs to switch between Chat, Code, and Tasks panels

> **Note:** The access code stays valid until you restart the server. You can enter it again to reconnect (for example after your phone's browser closes) and from more than one device. Restart the server to rotate the code and end all sessions.

#### Enable Authentication

For untrusted environments where you want the pin code auth experience:

```bash
npx kiro-mobile-bridge --auth
```


#### How It Works

```
┌─────────────────┐     CDP      ┌─────────────────┐
│   Kiro IDE      │◄────────────►│  Bridge Server  │
│ (port 9000-9003)│              │   (port 3050)   │
└─────────────────┘              └────────┬────────┘
                                          │
                                   HTTP + WebSocket
                                          │
                                 ┌────────▼────────┐
                                 │  Mobile Client  │
                                 │   (browser)     │
                                 └─────────────────┘
```

1. **Discovery**: Server scans the CDP ports (9000, 9006-9010, 9222, 9229 by default) for Kiro instances (adaptive: 10s → 30s when stable, and right away when a phone connects and no Kiro window is known yet)
2. **Connection**: Connects to Kiro via CDP WebSocket
3. **Change detection**: A small watcher inside Kiro's chat page counts DOM changes, so each poll (500ms while the chat is changing, 800ms when idle) only copies the chat when something changed, plus a safety copy every 10s
4. **Snapshots**: The copy keeps the latest 4 turns of the conversation; the phone can ask for 4 more at a time with **Show earlier turns**. Snapshots and Kiro's CSS are sent gzipped
5. **Rendering**: The phone renders at most once per second, updates only what changed (turn by turn), and skips updates while the page is hidden
6. **Idle**: While no phone is connected, the bridge does not poll Kiro at all
7. **Messages**: Injects text into Kiro's chat input via CDP

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `PORT` (env) | `3050` | Port the bridge serves the phone UI on |
| `CDP_PORTS` (env) | `9000,9006,9007,9008,9009,9010,9222,9229` | Comma-separated CDP ports to scan for Kiro. Narrow it to Kiro's port if another Electron app (for example VS Code) also has a debugging port open |
| `--auth` | off | Require the 6-digit access code (see [Enable Authentication](#enable-authentication)) |
| `--perf` | off | Print profiling summaries (see [Profiling](#profiling)) |

```bash
PORT=3060 CDP_PORTS=9000 npm start -- --auth
```

How many turns a long chat shows by default (`CHAT_TURN_LIMIT`, 4), how many each **Show earlier turns** tap adds (`CHAT_TURN_PAGE`, 4), the polling intervals and the safety copy interval are constants in `src/utils/constants.js`.

## Profiling

Profiling is off unless you ask for it, on either side:

- **Server**: start with `--perf` (`npm start -- --perf`). Every 10 seconds the console prints how long each capture from Kiro took, how many polls skipped the copy because nothing changed, how many updates were broadcast, and the snapshot and CSS sizes. It also prints up to 3 short excerpts of where the chat HTML changed, which helps spot content that changes on every poll.
- **Phone**: open the page with `?perf=1` (for example `http://192.168.1.100:3050/?perf=1`). Every 10 seconds the phone sends a summary to the server, printed as `[Client Log] [perf] ...`: download sizes and times, render time split by step, how often the main thread was blocked, element and CSS rule counts, running animations, and the chat's scroll state, including what caused any jump to the top.

> **Privacy:** with `--perf` the change excerpts contain fragments of your chat, printed to the server console. Nothing leaves your machine.

## Troubleshooting

#### "No sessions available"

- Make sure Kiro's debugging port is enabled (`"remote-debugging-port"` in `argv.json`, or `--remote-debugging-port=9000`) and that Kiro was fully restarted after changing `argv.json`
- Make sure that port is in `CDP_PORTS` if you set it
- Check that Kiro has a chat/agent session open
- Wait a few seconds for discovery 

#### Can't connect from phone

- Ensure phone and computer are on the **same network**
- Check your firewall allows connections on port 3050
- Try the IP address shown in the server output (not `localhost`)

#### Windows: Works on your computer but not on mobile, even on same WiFi.

**Root Cause:** Node.js firewall rule only allows **Public** networks by default. If your network is set to **Private**, mobile devices can't connect.

**Quick Fix - Option 1: Change Network to Public (Easiest)**
1. Open **Settings** → **Network & Internet**
2. Click your connection (WiFi or Ethernet)
3. Under "Network profile type", select **Public network (Recommended)**
4. Try accessing from mobile again

**Quick Fix - Option 2: Update Firewall Rule (Better for home networks)**

Run this command **as Administrator** (Win + X → Terminal Admin):
```cmd
netsh advfirewall firewall set rule name="Node.js JavaScript Runtime" new profile=private,public
```

#### Linux: Firewall blocking connections

If you're on Linux and can't connect from your phone, your firewall may be blocking port 3050. Allow it with:

```bash
# UFW (Ubuntu, Arch, etc.)
sudo ufw allow 3050/tcp

# Or with iptables directly
sudo iptables -A INPUT -p tcp --dport 3050 -j ACCEPT
```

## Security Notes

#### OTP Authentication
- Use `--auth` to enable authentication for untrusted environments
- A **6-digit access code** is generated on each server startup and displayed in the terminal
- The code stays valid until the server restarts — you can enter it again to reconnect (e.g. after your phone's browser is closed and reopened) and from more than one device
- Failed attempts are **rate limited** — after 5 wrong codes, the login page locks for 60 seconds
- Sessions use **HttpOnly cookies** — tokens are not exposed to client-side JavaScript
- Restart the server whenever you want to invalidate the current code and all active sessions

## Stability

The server is hardened to stay alive through all common failure scenarios:

- **Unhandled exceptions/rejections** — logged and swallowed, process stays alive
- **CDP disconnects** — gracefully cleaned up, discovery loop auto-reconnects
- **WebSocket drops** — ping/pong keepalive (30s) detects dead connections; broadcasts are wrapped in try/catch
- **Concurrent polling** — reentrancy guards prevent race conditions when async operations overlap
- **Route errors** — all critical endpoints (`/send`, `/click`, `/inject-file`, `/upload-base64`) have try/catch
- **HTTP/WebSocket server errors** — handled at the server level

You should never need to restart the bridge unless you restart Kiro itself with a debugging port that is not in `CDP_PORTS`.

## Auto-Start on Boot (Windows)

To run the bridge automatically when your machine starts:

**Option 1: Windows Startup Folder**

1. Press `Win + R`, type `shell:startup`, hit Enter
2. Create a file `kiro-mobile-bridge.bat` there with:
```bat
@echo off
cd /d E:\Experiements\kiro-mobile-bridge
npm start
```

**Option 2: Task Scheduler (Hidden)**

```cmd
schtasks /create /tn "KiroMobileBridge" /tr "cmd /c cd /d E:\Experiements\kiro-mobile-bridge && npm start --" /sc onlogon /rl highest
```

To remove: `schtasks /delete /tn "KiroMobileBridge" /f`

> **Note:** Kiro must also have its debugging port enabled for the bridge to connect. Setting it in `argv.json` (see [step 2](#2-enable-kiros-debugging-port-cdp)) means you never have to launch Kiro from a terminal.

## Auto-Start with systemd (Linux, WSL)

[`examples/systemd/kiro-mobile-bridge.service`](examples/systemd/kiro-mobile-bridge.service) runs the bridge as a systemd user service. It runs all the time and attaches to Kiro whenever Kiro is up with its debugging port open; with no phone connected it only checks for Kiro every 10-30 seconds.

1. Copy it and edit `WorkingDirectory`, `ExecStart` (the path to `node`, for example from `command -v node`; nvm installs are not on systemd's `PATH`) and the `Environment=` lines:
   ```bash
   mkdir -p ~/.config/systemd/user
   cp examples/systemd/kiro-mobile-bridge.service ~/.config/systemd/user/
   ```
2. Enable and start it:
   ```bash
   systemctl --user daemon-reload
   systemctl --user enable --now kiro-mobile-bridge
   ```
3. Follow the logs with `journalctl --user -u kiro-mobile-bridge -f`.

To keep it running when you are logged out, run `loginctl enable-linger "$USER"` once. On WSL, systemd must be enabled (`[boot] systemd=true` in `/etc/wsl.conf`). The service only runs while WSL is running. If Kiro runs on Windows, its debugging port listens on Windows' localhost only, which WSL can reach with `networkingMode=mirrored` in `%USERPROFILE%\.wslconfig`.

## License

MIT
