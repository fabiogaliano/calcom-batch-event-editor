/**
 * This file is the entry point for the Preact app, it sets up the root
 * element and renders the App component to the DOM.
 *
 * It is included in `src/index.html`.
 */

import { render } from "preact";
import { App } from "./App";

function start() {
  const root = document.getElementById("root")!;
  render(<App />, root);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", start);
} else {
  start();
}
