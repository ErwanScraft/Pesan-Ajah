import { initHomepageBanner } from "./banner.js";

export function initIndexPage() {
  if (document.body.dataset.page !== "index") {
    return;
  }

  initHomepageBanner();
}
