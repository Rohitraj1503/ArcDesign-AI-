# ArcDesign AI

A futuristic AI-assisted design platform frontend prototype built with React 19, Vite, Framer Motion, and Lucide icons.

## Project structure

```
ArcDesign-AI-/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
├── README.md
└── src/
    ├── App.jsx
    ├── main.jsx
    └── styles.css
```

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

The production output is generated in the `dist/` folder.

## Deploy on Vercel

- Framework preset: **Vite**
- Root directory: **./**
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

## Current status

This repository contains the frontend prototype. The AI generation interaction is currently a UI demo; backend services, authentication, persistent project storage, and real AI integration are not connected yet.
