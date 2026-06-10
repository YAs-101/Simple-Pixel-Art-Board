# 🎨 Simple Pixel Art Board

A clean, feature-rich pixel art drawing tool built with vanilla HTML, CSS, and JavaScript. Draw, fill, erase, and export pixel art — no dependencies, no setup, just open and create.

![License](https://img.shields.io/badge/license-MIT-blue)
![Pure JS](https://img.shields.io/badge/made%20with-vanilla%20JS-yellow)

## ✨ Features

- **Four Drawing Tools** — Pen, Eraser, Flood Fill, and Eyedropper
- **Customizable Canvas** — Resize from 4×4 up to 64×64 pixels
- **Rich Color System** — 40 preset colors + native color picker + HEX input
- **Foreground & Background Colors** — Swap with one click
- **Variable Brush Size** — 1px to 8px
- **Mirror Drawing Mode** — Draw symmetrically across the vertical axis
- **Undo / Redo** — 50-step history with Ctrl+Z / Ctrl+Y
- **Zoom Controls** — Zoom in/out with buttons, mouse wheel, or keyboard
- **Grid Toggle** — Show or hide the pixel grid overlay
- **Export as PNG** — Save at 1×, 4×, or 8× resolution
- **Dark Theme** — Warm brown industrial aesthetic, easy on the eyes
- **Mobile Responsive** — Collapsible sidebar for small screens
- **Keyboard Shortcuts** — Full keyboard support for efficient workflow
- **Particle Effects** — Subtle particle animations on cursor movement

## 🚀 Quick Start

Just open `index.html` in any modern browser. No server, no build step, no dependencies.

```bash
# Clone the repository
git clone https://github.com/YAs-101/Simple-Pixel-Art-Board.git

# Open in browser
open Simple-Pixel-Art-Board/index.html
```

Or simply download and double-click `index.html`.

## 🎮 Usage

| Tool        | Shortcut | Description                               |
|-------------|----------|-------------------------------------------|
| Pen         | `P`      | Draw with the foreground color            |
| Eraser      | `E`      | Erase pixels (make transparent)           |
| Fill        | `F`      | Flood-fill a connected area               |
| Eyedropper  | `I`      | Pick a color from the canvas              |

| Action        | Shortcut           |
|---------------|--------------------|
| Undo          | `Ctrl + Z`         |
| Redo          | `Ctrl + Y`         |
| Zoom In       | `+` / `=`          |
| Zoom Out      | `-`                |
| Reset Zoom    | `0`                |
| Brush Size +  | `]`                |
| Brush Size -  | `[`                |

> **Right-click** on any pixel to quickly pick its color (alternative to the eyedropper tool).

## 📁 Project Structure

```
Simple-Pixel-Art-Board/
├── index.html      # Main HTML structure and UI
├── style.css       # All styles — warm brown dark theme
├── app.js          # Core drawing engine and interactions
└── README.md       # You are here
```

## 🛠️ Tech Stack

- **HTML5** — Semantic markup with inline SVG icons
- **CSS3** — CSS custom properties, flexbox, responsive design
- **Vanilla JavaScript** — Canvas API, event handling, no frameworks

## 📸 Screenshots

> *Add screenshots of your pixel art creations here!*

```html
<!-- Example: -->
<!-- <img src="screenshots/demo.png" width="600" alt="Pixel Art Board Demo" /> -->
```

## 🎯 Use Cases

- Create pixel art characters, icons, and sprites
- Design cross-stitch or perler bead patterns
- Teach kids about digital art and coordinates
- Prototype game assets
- Relax and doodle

## 📄 License

MIT — feel free to use, modify, and share.

---

Made with ❤️ for the Web Programming course.
