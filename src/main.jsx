import React from "react";
import { createRoot } from "react-dom/client";
import FinanceFlowApp from "./FinanceFlow.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <FinanceFlowApp />
  </React.StrictMode>
);
