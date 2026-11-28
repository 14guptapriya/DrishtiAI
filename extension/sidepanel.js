
const statusEl = document.getElementById("status");
const listenBtn = document.getElementById("listenBtn");
const stopBtn = document.getElementById("stopBtn");
const wakeToggle = document.getElementById("wakeToggle");
const messages = document.getElementById("messages");

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let listening = false;
let wakeMode = false;
let wakeActive = false;
let processingCommand = false;
let restartTimer = null;
let lastExecutedCommand = "";
let lastExecutedAt = 0;

// -------------------- UI HELPERS --------------------

function setStatus(value) {
  statusEl.textContent = value;
}

function addMessage(text, who = "assistant") {
  const p = document.createElement("p");
  p.className = `message ${who}`;
  p.textContent = text;
  messages.appendChild(p);
  messages.scrollTop = messages.scrollHeight;
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    addMessage("Speech output is not supported.");
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-IN";
  utterance.rate = 0.95;

  utterance.onend = () => {
    if (wakeMode && wakeToggle.checked) {
      scheduleRestart();
    }
  };

  window.speechSynthesis.speak(utterance);
}

function respond(text) {
  addMessage(text);
  speak(text);
}

// -------------------- COMMAND HANDLING --------------------

function handleCommand(raw) {
  const command = raw.trim();

  if (!command) return;

  addMessage(command, "user");

  const wakePattern = /^hey\s+drishti\b[,.! ]*/i;

  // Wake phrase and command in the same sentence
  if (wakePattern.test(command)) {
    const rest = command.replace(wakePattern, "").trim();

    wakeActive = true;

    if (!rest) {
      respond("Yes, I'm listening. What would you like me to do?");
      setStatus("Drishti activated");
      return;
    }

    executeCommand(rest);
    return;
  }

  // Command after wake phrase was detected separately
  if (wakeMode && wakeActive) {
    executeCommand(command);
    return;
  }

  // Normal push-to-talk mode
  if (!wakeMode) {
    executeCommand(command);
  }
}

async function executeCommand(command) {
  const normalized = command.toLowerCase().replace(/\s+/g, " ").trim();

  if (processingCommand) return;

  // Prevent the same command from being processed twice
  if (
    normalized === lastExecutedCommand &&
    Date.now() - lastExecutedAt < 3000
  ) {
    return;
  }

  lastExecutedCommand = normalized;
  lastExecutedAt = Date.now();

  processingCommand = true;
  setStatus("Processing command");

  try {
    await handleIntent(command);
  } catch (error) {
    console.error("Command error:", error);
    respond("Sorry, something went wrong while processing your request.");
  } finally {
    processingCommand = false;

    // Return to wake-word listening
    if (wakeMode && wakeToggle.checked) {
      wakeActive = false;
      setStatus("Waiting for Hey Drishti");
      scheduleRestart();
    } else {
      setStatus("Ready");
    }
  }
}

// -------------------- INTENT HANDLING --------------------

async function handleIntent(command) {
  const lower = command.toLowerCase();

  if (
    lower.includes("read") &&
    (lower.includes("page") || lower.includes("screen"))
  ) {
    const page = await readCurrentPage();

    if (!page) return;

    const summary =
      `This page is titled ${page.title || "Untitled"}. ` +
      `${page.headings.length
        ? "Headings: " + page.headings.join(", ") + ". "
        : ""}` +
      page.text.slice(0, 1200);

    respond(summary || "I couldn't find readable text on this page.");
    return;
  }

  if (
    lower.includes("what can i do") ||
    lower.includes("options") ||
    lower.includes("buttons")
  ) {
    const page = await readCurrentPage();

    if (!page) return;

    const actions = page.buttons.length
      ? page.buttons.join(", ")
      : "I couldn't identify labelled buttons.";

    const links = page.links.length
      ? page.links.slice(0, 8).join(", ")
      : "No labelled links found.";

    respond(
      `The page is ${page.title}. Available buttons include: ${actions}. Some links are: ${links}.`
    );
    return;
  }

  if (
    lower.includes("food") ||
    lower.includes("pizza") ||
    lower.includes("paneer")
  ) {
    respond(
      "I can help explore the food ordering demo. Ask me to read this page first."
    );
    return;
  }

  respond(
    `I heard: ${command}. In Phase 1, I can read the current page and describe its buttons and links.`
  );
}

// -------------------- PAGE READING --------------------

function readCurrentPage() {
  return new Promise(async (resolve) => {
    try {
      const [tab] = await chrome.tabs.query({
        active: true,
        lastFocusedWindow: true
      });

      if (!tab?.id) {
        respond("I couldn't find an active tab.");
        resolve(null);
        return;
      }

      chrome.tabs.sendMessage(
        tab.id,
        { type: "DRISHTI_READ_PAGE" },
        (response) => {
          if (chrome.runtime.lastError || !response?.ok) {
            respond(
              "I can't read this page yet. Please use the included local demo or a page where the extension has permission."
            );
            resolve(null);
            return;
          }

          resolve(response.page);
        }
      );
    } catch (error) {
      console.error(error);
      respond("Something went wrong while reading the page.");
      resolve(null);
    }
  });
}

// -------------------- WAKE WORD / SPEECH RECOGNITION --------------------

function scheduleRestart() {
  clearTimeout(restartTimer);

  if (!wakeMode || !wakeToggle.checked) return;

  restartTimer = setTimeout(() => {
    if (
      wakeMode &&
      wakeToggle.checked &&
      !listening &&
      !processingCommand &&
      !window.speechSynthesis.speaking
    ) {
      startListening();
    }
  }, 800);
}

function startListening() {
  if (!SpeechRecognition) {
    respond(
      "Speech recognition is not available. Please use a recent version of Google Chrome."
    );
    return;
  }

  if (listening || processingCommand) return;

  clearTimeout(restartTimer);

  recognition = new SpeechRecognition();

  recognition.lang = "en-IN";
  recognition.continuous = true;
  recognition.interimResults = false;

  recognition.onstart = () => {
    listening = true;

    setStatus(
      wakeMode
        ? wakeActive
          ? "Drishti is listening"
          : "Waiting for Hey Drishti"
        : "Listening"
    );

    listenBtn.textContent = "Listening…";
  };

  recognition.onresult = (event) => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (!event.results[i].isFinal) continue;

      const result = event.results[i][0];
      const transcript = result.transcript.trim();

      if (!transcript) continue;

      if (result.confidence < 0.35) {
        respond("Sorry, I didn't catch that clearly. Please repeat.");
        continue;
      }

      if (wakeMode) {
        // Ignore speech until wake phrase is detected
        if (!wakeActive && !/\bhey\s+drishti\b/i.test(transcript)) {
          continue;
        }

        handleCommand(transcript);
      } else {
        handleCommand(transcript);
        stopListening();
        break;
      }
    }
  };

  recognition.onerror = (event) => {
    console.error("Drishti Voice Error:", event.error);

    if (event.error === "not-allowed") {
      setStatus("Microphone permission denied");
      respond("Please allow microphone access in Chrome.");
    } else if (event.error === "audio-capture") {
      setStatus("Microphone unavailable");
      respond("I couldn't access your microphone.");
    } else if (event.error === "network") {
      setStatus("Network error");
      respond("Speech recognition encountered a network error.");
    } else if (
      event.error !== "no-speech" &&
      event.error !== "aborted"
    ) {
      setStatus("Voice unavailable");
    }
  };

  recognition.onend = () => {
    listening = false;
    listenBtn.textContent = "Start listening";

    if (wakeMode && wakeToggle.checked) {
      scheduleRestart();
    } else {
      setStatus("Ready");
    }
  };

  try {
    recognition.start();
  } catch (error) {
    console.error("Recognition start error:", error);
    setStatus("Ready");
  }
}

// STOP LISTENING 

function stopListening() {
  wakeMode = false;
  wakeActive = false;
  wakeToggle.checked = false;

  clearTimeout(restartTimer);

  if (recognition && listening) {
    recognition.stop();
  }

  listening = false;
  setStatus("Ready");
  listenBtn.textContent = "Start listening";

  window.speechSynthesis?.cancel();
}

//EVENT LISTENERS 

listenBtn.addEventListener("click", () => {
  wakeMode = false;
  wakeActive = false;
  startListening();
});

if (wakeToggle) {
  wakeToggle.addEventListener("change", () => {
    if (wakeToggle.checked) {
      wakeMode = true;
      wakeActive = false;

      respond("Drishti wake mode is on. Say Hey Drishti when you need me.");

      scheduleRestart();
    } else {
      stopListening();
    }
  });
}

if (stopBtn) {
  stopBtn.addEventListener("click", stopListening);
}

document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => {
    handleIntent(button.dataset.command);
  });
});
// Wispr Flow integration

const wisprInput = document.getElementById("wisprCommandInput");
const processWisprBtn = document.getElementById("processWisprBtn");

let wisprAutoSubmitTimer = null;

function processWisprCommand() {
  clearTimeout(wisprAutoSubmitTimer);

  const command = wisprInput.value.trim();
  if (!command) return;

  // Clear the field and release its focus
  wisprInput.value = "";
  wisprInput.blur();

  addMessage(command, "user");

  // Pause browser speech recognition while processing Wispr input
  if (listening && recognition) {
    try {
      recognition.stop();
    } catch (error) {
      console.log("Recognition already stopped.");
    }
  }

  // Wispr commands should work even without the wake phrase
  executeCommand(command);
}

// Automatically submit when Wispr inserts text
wisprInput.addEventListener("input", () => {
  clearTimeout(wisprAutoSubmitTimer);

  if (!wisprInput.value.trim()) return;

  setStatus("Wispr transcript received");

  // Wait for Wispr to finish inserting the transcript
  wisprAutoSubmitTimer = setTimeout(() => {
    processWisprCommand();
  }, 1200);
});

// Manual fallback
processWisprBtn.addEventListener("click", processWisprCommand);

// Enter submits manually
wisprInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    processWisprCommand();
  }
});
