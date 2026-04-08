import React from "react";

const Sidebar = ({ activeView, setActiveView, darkMode, setDarkMode }) => {
  const items = ["Document Q&A", "Chatbot", "Resume Analyzer", "Study Planner", "Study Organizer"];

  return (
    <aside className="sidebar">
      <h2>AI Business Assistant</h2>
      <button className="nav-button" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? "Switch to Light" : "Switch to Dark"}
      </button>
      {items.map((item) => (
        <button
          key={item}
          className={activeView === item ? "nav-button active" : "nav-button"}
          onClick={() => setActiveView(item)}
        >
          {item}
        </button>
      ))}
    </aside>
  );
};

export default Sidebar;
