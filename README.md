
# Drishti AI

**A Voice-First Accessibility Companion for Understanding the Web**

Drishti AI is a voice-driven accessibility prototype designed to help visually impaired users understand and interact with web content through natural spoken commands.

Instead of relying entirely on traditional visual navigation, users can ask Drishti to read webpages, describe available actions, and provide spoken feedback.

The goal is to make everyday web browsing more accessible through a persistent conversational assistant.

---

## Key Features

- **Wake-Word Activation:** Activate the assistant using "Hey Drishti".
- **Voice Commands:** Give natural spoken instructions through browser speech recognition.
- **Wispr Flow Integration:** Use desktop voice dictation to enter commands into Drishti.
- **Automatic Command Processing:** Automatically process transcribed commands without manually clicking the submit button.
- **Webpage Understanding:** Extract webpage titles, headings, visible text, buttons, and links.
- **Text-to-Speech:** Convert webpage information and assistant responses into spoken output.
- **Chrome Side Panel:** Access the assistant alongside the active webpage.
- **Interactive Demo:** Includes a sample food-ordering webpage for testing accessibility features.

---

## How It Works

```text
          User
           |
           v
     Voice Input
           |
      +----+----+
      |         |
      v         v
  Browser    Wispr Flow
  Speech     Desktop
 Recognition Dictation
      |         |
      +----+----+
           |
           v
    Drishti AI
   Command Handler
           |
           v
    Chrome Content
       Script
           |
           v
   Webpage Extraction
           |
           v
    Text-to-Speech
           |
           v
    Spoken Response
```

Drishti supports two command-input paths:

1. Browser-based speech recognition with wake-word activation.
2. Wispr Flow desktop dictation, which inserts transcribed commands into the extension's command field for automatic processing.

Wispr Flow is integrated through its desktop dictation workflow, not through a direct SDK or API connection.

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Browser Integration | Chrome Extension Manifest V3 |
| Speech Recognition | Web Speech API |
| Speech Output | SpeechSynthesis API |
| Voice Dictation | Wispr Flow |
| Containerization | Docker, Docker Compose |

---

## Project Structure

```text
DrishtiAI/
│
├── app/
│   ├── server.js
│   └── public/
│       ├── app.js
│       ├── index.html
│       └── style.css
│
├── demo/
│   └── food-ordering.html
│
├── extension/
│   ├── background.js
│   ├── content.js
│   ├── manifest.json
│   ├── sidepanel.html
│   ├── sidepanel.js
│   └── styles/
│       └── sidepanel.css
│
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Docker Desktop
- Google Chrome
- Wispr Flow desktop application (for Wispr-based voice input)

### 1. Clone the Repository

```bash
git clone https://github.com/14guptapriya/DrishtiAI.git
cd DrishtiAI
```

### 2. Build and Run Using Docker

Start the application:

```bash
docker compose up --build
```

Docker automatically installs the Node.js dependencies, builds the application image, and starts the Express server.

### 3. Access the Application

Once the container is running:

| Application | URL |
|---|---|
| Drishti AI Landing Page | http://localhost:3000 |
| Food Ordering Demo | http://localhost:3000/demo/food-ordering.html |
| Health Check | http://localhost:3000/api/health |

### 4. Install the Chrome Extension

The Chrome extension is loaded separately from the Docker container.

1. Open Google Chrome.
2. Navigate to `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the `extension` folder from the cloned repository.
6. Open the local food-ordering demo.
7. Open the Drishti AI side panel using the extension icon.

---

## Using Drishti AI

### Method 1: Wake-Word Voice Interaction

1. Open the Drishti AI side panel.
2. Enable wake-word listening.
3. Say **"Hey Drishti"**.
4. Give a command such as **"Read this page"**.
5. Drishti extracts the webpage content and reads it aloud.

### Method 2: Wispr Flow Dictation

1. Ensure Wispr Flow is running on your desktop.
2. Open the Drishti AI side panel.
3. Focus the Wispr command input field.
4. Hold your configured Wispr push-to-talk shortcut.
5. Speak your command and release the shortcut.
6. Drishti automatically processes the inserted transcription.

---

## Running Without Docker

For local development, Docker is the recommended execution method. Alternatively, developers can run the Node.js server directly.

Install dependencies:

```bash
npm install
```

Start the server:

```bash
npm start
```

The application will be available at `http://localhost:3000`.

---

## Stopping the Application

Stop the Docker Compose application:

```bash
docker compose down
```

To stop the running foreground process, press `Ctrl + C`.

---

## Current Development Scope

Drishti AI is currently an early-stage prototype focused on:

- Persistent voice interaction through the Chrome side panel.
- Wake-word-based assistant activation.
- Voice-based webpage reading.
- Extraction of webpage content and interactive elements.
- Wispr Flow desktop dictation integration.
- Spoken responses through text-to-speech.

### Planned Improvements

- Voice-based webpage navigation.
- Context-aware identification of interactive elements.
- Voice-assisted form completion.
- AI-powered task understanding and planning.
- Confirmation before sensitive actions such as payments and purchases.
- Expanded support for different websites and web applications.

---

## Important

- The current prototype is primarily tested with the included local demonstration webpage.
- Chrome extension permissions determine which webpages can be accessed.
- Browser speech recognition depends on browser support, microphone permissions, and network availability.
- Wispr Flow operates as a separate desktop application.
- Direct Wispr SDK/API integration is not implemented.
- Autonomous navigation and execution of website actions are not yet implemented.

---

## Project Vision

Drishti AI aims to move beyond conventional voice assistants by acting as a conversational accessibility layer between users and the web.

The long-term vision is to help visually impaired users independently understand webpages, discover available actions, and complete everyday digital tasks through voice.

---

## License

This project is currently intended for prototype demonstration and educational development.
