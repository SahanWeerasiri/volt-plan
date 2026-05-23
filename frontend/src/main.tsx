import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AsgardeoProvider } from "@asgardeo/react";
import App from "./App";
import "./index.css";
import { applyTheme, theme } from "./theme";
import { AsgardioAuthProvider } from "./context/AsgardioAuthContext";

applyTheme(theme);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AsgardeoProvider
      clientId={import.meta.env.VITE_ASGARDIO_CLIENT_ID}
      baseUrl={import.meta.env.VITE_ASGARDIO_BASE_URL}
      storage="sessionStorage"
    >
      <BrowserRouter>
        <AsgardioAuthProvider>
          <App />
        </AsgardioAuthProvider>
      </BrowserRouter>
    </AsgardeoProvider>
  </React.StrictMode>
);
