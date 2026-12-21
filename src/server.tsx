import { renderToString } from "react-dom/server";
import App from "./App";
export const render = (lang: "tr" | "en") =>
  renderToString(<App lang={lang} />);
