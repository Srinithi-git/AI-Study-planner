# AI Business Assistant

A full-stack AI-powered web app with:
- Document Q&A from uploaded PDFs
- General AI Chatbot
- Resume Analyzer (structured and working)
- Study Planner (plan generator + curated ideas)
- Document search snippets (offline keyword lookup)
- Study Organizer (timetable, tasks, exams, reminders, goals)
- Attendance tracker
- Notes upload (PDF/Image metadata)
- Gamification (streaks + points)
- Dashboard widgets + quick visual progress graphs
- Dark mode toggle

## Tech Stack
- Frontend: React (functional components + hooks)
- Backend: Java Spring Boot (REST API)
- AI: OpenAI Chat Completions API
- PDF: Apache PDFBox

 basic idea:  https://frontend-mimph7psb-srinithis-projects-81009f56.vercel.app

## Folder Structure

```text
AI PROJECT/
  backend/
    pom.xml
    src/main/java/com/aibusinessassistant/
      AiBusinessAssistantApplication.java
      config/AppConfig.java
      controller/AiController.java
      dto/
      exception/
      service/
    src/main/resources/application.properties
  frontend/
    package.json
    public/index.html
    src/
      App.js
      App.css
      api.js
      index.js
      components/
        Sidebar.js
        FileUpload.js
        ChatWindow.js
        StudyPlannerPanel.js
        StudyOrganizerPanel.js
```

## Backend Setup (Spring Boot)

1. Go to backend folder:
```bash
cd backend
```

2. Set OpenAI API key environment variable:

PowerShell:
```powershell
$env:OPENAI_API_KEY="your_openai_api_key"
```

Command Prompt:
```cmd
set OPENAI_API_KEY=your_openai_api_key
```

3. Run backend:
```bash
mvn spring-boot:run
```

Backend runs at: `http://localhost:8080`

### Optional: Run in Mock Mode (no OpenAI quota needed)

Use this for interview/demo flow when you do not have OpenAI credits.

PowerShell:
```powershell
$env:APP_MOCK_ENABLED="true"
mvn spring-boot:run
```

Command Prompt:
```cmd
set APP_MOCK_ENABLED=true
mvn spring-boot:run
```

In mock mode, `/ask`, `/chat`, and `/resume/analyze` return simulated AI responses.

## Frontend Setup (React)

1. Go to frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start app:
```bash
npm start
```

Frontend runs at: `http://localhost:3000`

## Live Deployment

- Frontend (Vercel): `https://frontend-mimph7psb-srinithis-projects-81009f56.vercel.app`

## API Endpoints

Base URL: `http://localhost:8080/api`

- `POST /upload` - Upload PDF for document Q&A
- `POST /ask` - Ask question from uploaded document context
- `GET /document/insights` - Offline document stats and top keywords (no OpenAI required)
- `GET /document/search?query=...` - Find matching lines from uploaded PDF
- `POST /chat` - General chatbot question
- `POST /resume/analyze` - Upload resume PDF and analyze with AI
- `POST /study/plan` - Generate practical day-wise study plan
- `GET /study/ideas` - Get starter study planner ideas

## Notes
- Document text is stored temporarily in memory (simple implementation).
- Document Insights (word count, read time, keywords) works fully offline without API key.
- Document search works offline: in Document Q&A chat, send `search: your-keyword`.
- Study Planner works without API key and gives reusable roadmap ideas.
- Study Organizer works offline in frontend and saves data in browser local storage.
- Attendance, notes metadata, reminders, widgets, and gamification are all local and offline-friendly.
- Use the sidebar toggle to switch dark/light mode.
- OpenAI key is loaded from environment variable only.
- Mock mode can be enabled with `APP_MOCK_ENABLED=true` for offline/demo usage.
- Exception handling is centralized using `@RestControllerAdvice`.
- UI is responsive with sidebar + main chat panel.
