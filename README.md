# NETCORE.OPS — Virtual Data Center

A photorealistic 3D virtual data center built like a game (Data Center Tycoon vibe)
for managing a real TV-broadcast server room. Manually drag cables between devices,
control every server, and monitor live metrics — all in WebGL.

## Stack

- React 18 · TypeScript · Vite
- Three.js · @react-three/fiber · @react-three/drei
- Framer Motion · Zustand · React Router v6
- Lucide icons

State is persisted to localStorage. Backend pollers (MikroTik / SNMP / ASTRA / CAS)
are mocked at the API-panel level for the MVP.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

Login: any username/password. Try `admin / netcore`.

## Pages

- `/login` — Cinematic 3D DNA helix background, mouse parallax, particle field.
- `/dashboard` — 3D server room with 5 racks, orbital camera, hover lifts, click navigates.
- `/rack/:id` — Detailed 3D rack with devices, manual cable drawing, side editor, PDU control.

## Cable system

12 cable types with real colors and physics-based sag. Routing through
the right-side cable channel when endpoints are at different U heights.
Animated data pulses orbit along each cable. Click the **Cable** tool, click
the FROM-device, then the TO-device, choose type/ports/VLAN — done.

## Reset

The `RESET` button in the topbar restores the seed topology (5 racks, 38 devices,
30+ cables).
