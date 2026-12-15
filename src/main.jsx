import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { StoreProvider } from "./lib/StoreContext.jsx";
import { AuthProvider } from "./lib/AuthContext.jsx";
import "./styles.css";
import "./storefront.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <StoreProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </StoreProvider>
  </BrowserRouter>
);
