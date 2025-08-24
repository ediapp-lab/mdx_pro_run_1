// index.jsx
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./app.js";  // main app wrapper (routing, context, etc.)
import "./style.css";        // Tailwind and custom styles

/* -------------------------------
   React Entry Point
-------------------------------- */
const rootElement = document.getElementById("root");
const root = createRoot(rootElement);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
