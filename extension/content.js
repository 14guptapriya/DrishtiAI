// Phase 1: read a safe, concise summary of the current page.
// Phase 2 will add carefully-confirmed page actions.
function getPageSummary() {
  const clean = (value) => (value || "").replace(/\s+/g, " ").trim();
  const title = clean(document.title);
  const headings = [...document.querySelectorAll("h1,h2,h3")]
    .map(el => clean(el.innerText)).filter(Boolean).slice(0, 12);
  const buttons = [...document.querySelectorAll("button,[role='button']")]
    .map(el => clean(el.innerText || el.getAttribute("aria-label") || el.title))
    .filter(Boolean).slice(0, 20);
  const links = [...document.querySelectorAll("a")]
    .map(el => clean(el.innerText || el.getAttribute("aria-label")))
    .filter(Boolean).slice(0, 15);
  const text = clean(document.body?.innerText).slice(0, 5000);

  return { title, url: location.href, headings, buttons, links, text };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "DRISHTI_READ_PAGE") {
    try {
      sendResponse({ ok: true, page: getPageSummary() });
    } catch (error) {
      sendResponse({ ok: false, error: error.message });
    }
  }
  return true;
});