import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/authContext.tsx";
import { ReactLenis } from "./utils/lenis";
import { ToastContainer } from "./components/toast.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ReactLenis root>
          <ToastContainer/>
          <App />
        </ReactLenis>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);