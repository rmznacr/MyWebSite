import { hydrateRoot } from "react-dom/client";
import App from "./App";
import "@fontsource-variable/manrope";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "./style.css";
hydrateRoot(
  document.getElementById("root")!,
  <App lang={document.documentElement.lang === "en" ? "en" : "tr"} />,
);
