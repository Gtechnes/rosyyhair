import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";
import App from "./App.jsx";
import { store } from "./redux/store.js";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <App />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#0f172a", // dark background
              color: "#ff2d88", // rossy pink accent color for text
              border: "1px solid rgba(255,45,136,0.12)",
            },
          }}
        />
      </Provider>
    </BrowserRouter>
  </StrictMode>
);
