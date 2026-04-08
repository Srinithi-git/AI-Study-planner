import React, { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import FileUpload from "./components/FileUpload";
import ChatWindow from "./components/ChatWindow";
import StudyPlannerPanel from "./components/StudyPlannerPanel";
import StudyOrganizerPanel from "./components/StudyOrganizerPanel";
import {
  analyzeResume,
  askDocumentQuestion,
  chatWithAssistant,
  getDocumentInsights,
  searchDocumentSnippets,
  uploadDocument,
} from "./api";

function App() {
  const [activeView, setActiveView] = useState("Document Q&A");
  const [selectedFile, setSelectedFile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("ai_business_assistant_dark_mode");
    setDarkMode(saved === "true");
  }, []);

  useEffect(() => {
    localStorage.setItem("ai_business_assistant_dark_mode", String(darkMode));
  }, [darkMode]);

  const addMessage = (sender, text) => {
    setMessages((prev) => [...prev, { sender, text }]);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      addMessage("bot", "Please choose a PDF first.");
      return;
    }

    try {
      setLoading(true);
      if (activeView === "Resume Analyzer") {
        const response = await analyzeResume(selectedFile);
        addMessage("bot", response.data.answer);
      } else {
        await uploadDocument(selectedFile);
        addMessage("bot", "Document uploaded. You can now ask questions. Tip: use `search: keyword` to find matching lines.");

        const insightsResponse = await getDocumentInsights();
        const insights = insightsResponse.data;
        const keywords = insights.topKeywords?.length ? insights.topKeywords.join(", ") : "No keywords detected";
        addMessage(
          "bot",
          `Document Insights:\nWords: ${insights.wordCount}\nCharacters: ${insights.characterCount}\nEstimated read time: ${insights.estimatedReadingMinutes} min\nTop keywords: ${keywords}`
        );
      }
    } catch (error) {
      addMessage("bot", error?.response?.data?.error || "Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim()) {
      return;
    }

    const userMessage = inputText.trim();
    addMessage("user", userMessage);
    setInputText("");

    try {
      setLoading(true);
      if (activeView === "Document Q&A") {
        if (userMessage.toLowerCase().startsWith("search:")) {
          const query = userMessage.slice(7).trim();
          const response = await searchDocumentSnippets(query);
          const matches = response.data.matches || [];
          addMessage(
            "bot",
            matches.length
              ? `Top matches:\n- ${matches.join("\n- ")}`
              : "No matching lines found in the uploaded document."
          );
        } else {
          const response = await askDocumentQuestion(userMessage);
          addMessage("bot", response.data.answer);
        }
      } else if (activeView === "Chatbot") {
        const response = await chatWithAssistant(userMessage);
        addMessage("bot", response.data.answer);
      } else {
        addMessage("bot", "Upload a resume PDF to analyze it.");
      }
    } catch (error) {
      addMessage("bot", error?.response?.data?.error || "Request failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`app-container ${darkMode ? "dark-mode" : ""}`}>
      <Sidebar activeView={activeView} setActiveView={setActiveView} darkMode={darkMode} setDarkMode={setDarkMode} />

      <main className="main-panel">
        {activeView === "Study Planner" ? (
          <StudyPlannerPanel />
        ) : activeView === "Study Organizer" ? (
          <StudyOrganizerPanel />
        ) : (
          <>
            {(activeView === "Document Q&A" || activeView === "Resume Analyzer") && (
              <FileUpload
                label={activeView === "Document Q&A" ? "Upload Business Document (PDF)" : "Upload Resume (PDF)"}
                onFileChange={(event) => setSelectedFile(event.target.files[0])}
                onUpload={handleUpload}
                disabled={loading}
              />
            )}

            <ChatWindow messages={messages} loading={loading} />

            <div className="chat-input-area">
              <input
                type="text"
                placeholder={
                  activeView === "Chatbot"
                    ? "Ask anything..."
                    : activeView === "Document Q&A"
                      ? "Ask a question from your uploaded document..."
                      : "Resume Analyzer uses file upload."
                }
                value={inputText}
                onChange={(event) => setInputText(event.target.value)}
                disabled={loading}
              />
              <button onClick={handleSend} disabled={loading || activeView === "Resume Analyzer"}>
                Send
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
