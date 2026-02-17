# Timex ⏱️

A beautiful, fullscreen countdown timer app for training instructors. Built with Electron for macOS.

![Timex](assets/icon.png)

## Features

- **6 Visual Themes** — Minimal, Neon, Glass, Gradient, Retro, Aurora
- **Preset Timers** — 5, 10, 15, 30, 45, 60 minutes + custom
- **Custom Labels** — "Lunch Break", "Lab Time", etc.
- **Fullscreen Mode** — Perfect for projecting during training sessions
- **Keyboard Shortcuts** — Space (pause), R (reset), F (fullscreen), ↑↓ (±1 min)
- **Completion Alert** — Chime sound + confetti animation
- **Native macOS App** — Dock icon, traffic lights, vibrancy

## Quick Start

```bash
# Install dependencies
npm install

# Run the app
npm start

# Build .app bundle
npm run build
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Pause / Resume |
| `R` | Reset timer |
| `F` | Toggle fullscreen |
| `↑` | Add 1 minute |
| `↓` | Subtract 1 minute |
| `Esc` | Back to setup |

## Tech Stack

- **Electron** — Native macOS app wrapper
- **HTML/CSS/JS** — Zero-framework UI
- **Web Audio API** — Completion chime (no external files)

## License

MIT
