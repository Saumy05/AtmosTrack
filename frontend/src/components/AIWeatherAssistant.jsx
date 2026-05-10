import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL_NAME = "gemini-3-flash-preview";

const parseMarkdown = (text) => {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/^### (.+)$/gm, "<h5 style='margin:4px 0'>$1</h5>")
    .replace(/^## (.+)$/gm, "<h4 style='margin:4px 0'>$1</h4>")
    .replace(/^# (.+)$/gm, "<h3 style='margin:4px 0'>$1</h3>")
    .replace(/^[*-] (.+)$/gm, "<li style='margin-left:16px'>$1</li>")
    .replace(/\n/g, "<br>");
};

export default function AIWeatherAssistant({ selectedCity, currentWeather }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "assistant",
      text: `👋 Namaste! I'm your AI Weather Expert, powered by Google Gemini. How can I help you understand the atmosphere in ${selectedCity || "India"} today?`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const callGeminiAPI = async (userMessage) => {
    if (!API_KEY) {
      return "⚠️ Gemini API key not configured. Please add VITE_GEMINI_API_KEY to your .env file.";
    }

    // 🛑 QUOTA PROTECTION
    const minuteKey = `ai_chat_calls_${new Date().getMinutes()}`;
    const minuteCalls = parseInt(localStorage.getItem(minuteKey) || "0");
    if (minuteCalls >= 10) {
      return "AI is busy handling other requests. Please wait about 30 seconds and try again.";
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are an expert weather scientist and analyst named "AtmosBot". Answer weather-related questions concisely, accurately, and with a touch of professional enthusiasm. Use Markdown for formatting (bold, lists). Current context: City: ${selectedCity || "Unknown"}, Current Weather: ${JSON.stringify(currentWeather || {})}. User Question: ${userMessage}`,
                  },
                ],
              },
            ],
            generationConfig: {
              maxOutputTokens: 800,
              temperature: 0.7,
            },
          }),
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          return "🔄 **Free Tier Limit Reached**: The AI is taking a quick break. Google's free tier allows a limited number of requests per minute. Please try again in about 60 seconds!";
        }
        const error = await response.json();
        return `❌ AI Service Error: ${error.error?.message || "Failed to get response"}`;
      }

      const data = await response.json();
      
      localStorage.setItem(minuteKey, (minuteCalls + 1).toString());
      
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response from AI";
    } catch (error) {
      return `❌ Error: ${error.message}`;
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      type: "user",
      text: input,
      timestamp: new Date(),
    };

    setMessages([...messages, userMessage]);
    setInput("");
    setLoading(true);

    // Get AI response
    const aiResponse = await callGeminiAPI(input);
    const assistantMessage = {
      id: messages.length + 2,
      type: "assistant",
      text: aiResponse,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, assistantMessage]);
    setLoading(false);
  };

  return (
    <>
      {/* 🤖 FAB Button */}
      <motion.button
        className="ai-fab"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        title="AI Weather Assistant"
      >
        <span className="ai-fab-icon">🤖</span>
      </motion.button>

      {/* 💬 Chat Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="ai-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              className="ai-modal"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="ai-header">
                <h3 className="ai-title">
                  🤖 AI Weather Assistant
                </h3>
                <button
                  className="ai-close"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>

              {/* Messages */}
              <div className="ai-messages">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    className={`ai-message ${msg.type}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <div className="ai-message-content">
                      {msg.type === "assistant" ? (
                        <div dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.text) }} />
                      ) : (
                        <p>{msg.text}</p>
                      )}
                      <span className="ai-timestamp">
                        {msg.timestamp.toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </motion.div>
                ))}

                {loading && (
                  <motion.div
                    className="ai-message assistant"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="ai-typing">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="ai-input-group">
                <input
                  type="text"
                  className="ai-input"
                  placeholder="Ask about weather, predictions, or trends..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" && handleSendMessage()
                  }
                  disabled={loading}
                />
                <button
                  className="ai-send"
                  onClick={handleSendMessage}
                  disabled={loading || !input.trim()}
                  title="Send message"
                >
                  {loading ? "⏳" : "➤"}
                </button>
              </div>

              {/* Quick prompts */}
              <div className="ai-quick-prompts">
                <button
                  className="ai-prompt"
                  onClick={() =>
                    setInput(
                      `What's the weather forecast for ${selectedCity || "the selected city"} for the next 7 days?`
                    )
                  }
                >
                  📅 7-Day Forecast
                </button>
                <button
                  className="ai-prompt"
                  onClick={() =>
                    setInput(
                      `Will there be rain in ${selectedCity || "the selected city"} in the next 3 days?`
                    )
                  }
                >
                  💧 Rain Prediction
                </button>
                <button
                  className="ai-prompt"
                  onClick={() =>
                    setInput(
                      `Analyze the air quality trends for ${selectedCity || "the selected city"}`
                    )
                  }
                >
                  🌫️ AQI Analysis
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
