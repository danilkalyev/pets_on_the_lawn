import { createRoot } from "react-dom/client";
import { App } from "./App";
import "../styles/base.css";
import "../styles/scene.css";
import "../styles/panels.css";
import "../styles/controls.css";
import "../styles/layout.css";

createRoot(document.getElementById("app")!).render(<App />);
