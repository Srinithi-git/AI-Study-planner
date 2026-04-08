import React from "react";

const ChatWindow = ({ messages, loading }) => {
  return (
    <div className="chat-window">
      {messages.map((msg, index) => (
        <div key={`${msg.sender}-${index}`} className={`message ${msg.sender}`}>
          <strong>{msg.sender === "user" ? "You" : "AI"}:</strong> {msg.text}
        </div>
      ))}
      {loading && <div className="message bot">AI is thinking...</div>}
    </div>
  );
};

export default ChatWindow;
