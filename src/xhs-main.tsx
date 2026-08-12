import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { TeaApp } from "@/tea/TeaApp";
import "@/styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("root");
createRoot(root).render(
  <StrictMode>
    <TeaApp />
  </StrictMode>,
);
