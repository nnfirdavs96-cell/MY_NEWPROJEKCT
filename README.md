# NETCORE.OPS — Virtual Data Center

Photorealistic 3D virtual data center built like a game (Data Center Tycoon vibe)
for managing a TV-broadcast server room. Manually drag cables between devices,
control every server, and monitor live metrics — all in WebGL.

---

## How to open it (no install needed)

The repo ships a pre-built `dist/` folder. Just open it in a browser:

### Option A — open the file directly (Windows / macOS / Linux)

1. Скачай / распакуй проект.
2. Открой файл **`dist/index.html`** двойным кликом (или перетащи в Chrome / Firefox / Edge).

Сборка использует относительные пути и `HashRouter`, поэтому всё работает прямо
из `file:///...`.

### Option B — local server (recommended, фонты грузятся быстрее)

```bash
# requires Python 3
cd dist
python3 -m http.server 8080
# открой http://localhost:8080
```

или

```bash
npx serve dist
```

### Option C — dev mode (hot reload)

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # пересобрать dist/
```

Login: any username/password. Try `admin / netcore`.

---

## Stack

- React 18 · TypeScript · Vite (chunked: three / r3f / motion / app)
- Three.js · @react-three/fiber · @react-three/drei
- Framer Motion · Zustand (+ localStorage) · React Router v6 (HashRouter)
- Lucide icons

State is persisted to localStorage. The `RESET` button in the topbar restores
the seed topology (5 racks, 38 devices, 30+ cables).

---

## Pages

- `#/login` — cinematic 3D DNA helix background, mouse parallax, particle field.
- `#/dashboard` — 3D server room with 5 racks, orbital camera, hover lifts, click navigates.
- `#/rack/:id` — detailed 3D rack, manual cable drawing, side editor, PDU control.

## Cable system

12 cable types with real colors and physics-based sag. Routing through
the right-side cable channel when endpoints are at different U heights.
Animated data pulses orbit along each cable. Click the **Cable** tool, click
the FROM-device, then the TO-device, choose type/ports/VLAN — done.

## Backend (mock-only in MVP)

`API` tab shows host bindings and `PING` writes to the live console. Real
MikroTik / SNMP / ASTRA / CAS pollers are designed but not wired in this MVP —
all data lives in localStorage.
