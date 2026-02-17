# Timex ⏱️

A beautiful, fullscreen countdown timer app for training instructors. Built with Electron for macOS.

Perfect for displaying during class breaks, lab sessions, and lunch periods.

![Timex](assets/icon.png)

## ✨ Features

- 🎨 **6 Visual Themes** — Minimal, Neon, Glass, Gradient, Retro, Aurora
- ⏱️ **Preset Timers** — 5, 10, 15, 30, 45, 60 minutes + fully custom
- 🏷️ **Custom Labels** — "Lunch Break", "Lab Time", "Coffee Break", etc.
- 🖥️ **Fullscreen Mode** — Perfect for projecting during training sessions
- ⌨️ **Keyboard Shortcuts** — Space (pause), R (reset), F (fullscreen), ↑↓ (±1 min)
- 🔔 **Completion Alert** — Chime sound + confetti animation when timer ends
- 🍎 **Native macOS App** — Dock icon, traffic lights, vibrancy effects

## 📋 Prerequisites

- **Node.js** (v18 or later) — [Download](https://nodejs.org/) or install via Homebrew:
  ```bash
  brew install node
  ```

## 🚀 Quick Start

```bash
# Clone the repo
git clone https://github.com/amanjkhr/timer.git
cd timer

# Install dependencies
npm install

# Run the app
npm start
```

## 📦 Build macOS App

Build a standalone `.app` you can add to your Dock:

```bash
# Build the .app bundle
npm run build

# The app will be at:
# dist/mac-arm64/Timex.app (Apple Silicon)
# dist/mac/Timex.app (Intel)

# Copy to Applications (optional)
cp -R dist/mac-arm64/Timex.app /Applications/
```

Then drag **Timex** from Applications to your Dock.

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Pause / Resume |
| `R` | Reset timer |
| `F` | Toggle fullscreen |
| `↑` | Add 1 minute |
| `↓` | Subtract 1 minute |
| `Esc` | Back to setup |

## 🎨 Themes

| Theme | Description |
|-------|-------------|
| **Minimal** | Clean white-on-dark, thin font |
| **Neon** | Glowing cyan with pulsing shadows |
| **Glass** | Frosted glass card with backdrop blur |
| **Gradient** | Animated purple gradient background |
| **Retro** | Green-on-black terminal with scanlines |
| **Aurora** | Flowing aurora borealis colors |

Your theme choice is saved and persists between sessions.

## 📊 Use with Presentations

| Method | How |
|--------|-----|
| **Second display** | Run Timex fullscreen on a second monitor alongside your slides |
| **Split View** | Use macOS Split View — slides + Timex side by side |
| **PowerPoint** | Use the "Web Viewer" add-in to embed the timer |
| **OBS overlay** | Add as browser source for screen-sharing sessions |

## 🛠️ Tech Stack

- **Electron** — Native macOS app wrapper
- **HTML/CSS/JS** — Zero-framework UI
- **Web Audio API** — Completion chime (no external files needed)

## 📄 License

MIT
