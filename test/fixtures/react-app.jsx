import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { LithaCoffeeLoader } from "../../dist/react.js";

window.__log = [];
function App() {
  const [open, setOpen] = useState(true);
  const [progress, setProgress] = useState(50);
  const [show, setShow] = useState(true);
  useEffect(() => {
    window.__set = { setOpen, setProgress, setShow };
  }, []);
  if (!show) return null;
  return (
    <LithaCoffeeLoader
      isOpen={open}
      progress={progress}
      drink="cappuccino"
      locale="en"
      onReady={() => window.__log.push("ready")}
      onClose={() => {
        window.__log.push("close");
        setOpen(false);
      }}
    />
  );
}
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
