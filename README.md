# Glass Countdown

A lightweight Windows desktop countdown widget built with Electron.

Glass Countdown displays a live countdown to a user-defined target date and time through a minimal, transparent glass-style interface.

## Features

- Live countdown display: days, hours, minutes and seconds.
- Customizable target date and time.
- Editable countdown title.
- Persistent settings: saved preferences are restored when the application is reopened.
- Transparent, frameless desktop interface.
- System tray integration with show, hide and quit options.
- Remembers the window position.
- Windows startup support.

## Technologies

- Electron
- HTML
- CSS
- JavaScript
- Node.js

## Installation and Development

Make sure Node.js and npm are installed.

Clone the repository:

```bash
git clone https://github.com/Berattokus/GlassCountdown.git
cd GlassCountdown
```

Install dependencies:

```bash
npm install
```

Start the application:

```bash
npm start
```

## Build

To create the Windows installer:

```bash
npm run dist
```

The generated build files are placed in the `dist` directory.

## Project Structure

```text
GlassCountdown/
├── main.js
├── preload.js
├── renderer.js
├── index.html
├── style.css
├── package.json
├── package-lock.json
└── .gitignore
```

## Platform

Windows

## Developer

Berattokus

---

This project was developed as a personal desktop application project.