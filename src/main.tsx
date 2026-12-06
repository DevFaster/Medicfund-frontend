import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import SharedRequestPage from "./SharedRequestPage";
import "./styles.css";
import "./shared.css";

const requestReference = window.location.pathname.match(/^\/request\/([^/]+)\/?$/)?.[1];
createRoot(document.getElementById("root")!).render(<React.StrictMode>{requestReference ? <SharedRequestPage reference={decodeURIComponent(requestReference)} /> : <App />}</React.StrictMode>);
