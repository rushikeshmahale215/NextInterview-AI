# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.


A modern, dark-themed React + Vite web application for practicing AI-powered mock interviews with real-time voice transcription, instant AI coaching suggestions, customizable job descriptions, and interactive performance analytics.

## Features

- **Landing & Authentication:** Responsive product showcase (`LandingPage.jsx`) integrated with Firebase Authentication (`Login` / `Signup`) and protected routes.
- **Live Voice Mock Interviews (`Interview.jsx`):**
  - High-bitrate browser audio capture (`MediaRecorder`) with English (US/UK) language selection.
  - Real-time transcript display separating candidate responses and AI interviewer follow-ups.
  - **AI Coach Auto-Reply:** Generates structured, professional sample answers after each response.
  - **Custom Role Setup:** Configure Interview Title, Experience Level (`Beginner`, `Intermediate`, `Advanced`), and target Job Description.
  - **Session Integrity Guards:** Tab-switch detection and `beforeunload` warnings during active interviews.
- **Analytics Dashboard (`Dashboard.jsx`):**
  - Weekly and monthly **Performance Trend** area charts (`Recharts`).
  - **Skills & Language Progress** radar charts.
  - **Recent Interviews History:** Click any interview card to inspect the full Q&A transcript, copy it to clipboard, download it as a `.txt` file, or delete old sessions.

## Tech Stack

- **Framework:** React 18 + Vite
- **Routing:** React Router DOM
- **Authentication & Database:** Firebase (`firebase/app`, `firebase/auth`, `firebase/firestore`)
- **Charts & Animation:** Recharts, Framer Motion
- **Icons:** Lucide React

## Project Structure

```text
Frontend/Ai-interviewer/
├── public/
├── src/
│   ├── components/
│   │   ├── Contact.jsx
│   │   ├── Interview.jsx
│   │   ├── Interview.css
│   │   ├── ProtectedRoute.jsx
│   │   └── Setting.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Dashboard.css
│   │   ├── LandingPage.jsx
│   │   ├── landing.css
│   │   ├── Login.jsx
│   │   └── Signup.jsx
│   ├── App.jsx
│   ├── firebase.js
│   └── main.jsx
├── .env
├── package.json
└── vite.config.js
