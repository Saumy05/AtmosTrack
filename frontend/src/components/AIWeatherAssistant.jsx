import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL_NAME = "gemini-1.5-flash";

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
  const { language, t } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const greeting = language === "hi"
      ? `नमस्ते! मैं आपका AI मौसम विशेषज्ञ हूँ। मैं ${selectedCity || "भारत"} के मौसम को समझने में आपकी क्या मदद कर सकता हूँ?`
      : `👋 Namaste! I'm your AI Weather Expert, powered by Google Gemini. How can I help you understand the atmosphere in ${selectedCity || "India"} today?`;

    setMessages([{
      id: 1,
      type: "assistant",
      text: greeting,
      timestamp: new Date(),
    }]);
  }, [language, selectedCity]);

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
                    text: `You are "AtmosBot", a professional weather scientist. IMPORTANT: You must respond in the ${language === "hi" ? "HINDI" : "ENGLISH"} language. Context: City: ${selectedCity || "Unknown"}, Current Weather: ${JSON.stringify(currentWeather || {})}. User Question: ${userMessage}`,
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

    // Automatically speak if needed, or just provide the button
  };

  const speakText = (text) => {
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/<[^>]*>/g, '').replace(/[*#]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);

    const voices = window.speechSynthesis.getVoices();
    const langCode = language === "hi" ? "hi-IN" : "en-IN";
    utterance.voice = voices.find(v => v.lang === langCode) || voices.find(v => v.lang.startsWith(language));
    utterance.lang = langCode;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    window.speechSynthesis.speak(utterance);
  };

  const [isListening, setIsListening] = useState(false);

  const startVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = language === "hi" ? "hi-IN" : "en-IN";
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };
    recognition.start();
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
                <div className="flex items-center gap-3">
                  <h3 className="ai-title">🤖 AI Weather Assistant</h3>
                  <button
                    onClick={() => window.speechSynthesis.cancel()}
                    className="p-1.5 hover:bg-white/10 rounded-lg text-white/60 hover:text-white transition-colors"
                    title="Stop Speech"
                  >
                    🔇
                  </button>
                </div>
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
                        <>
                          <div dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.text) }} />
                          <button
                            onClick={() => speakText(msg.text)}
                            className="mt-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-orange-400 bg-orange-400/10 px-2 py-1 rounded-md hover:bg-orange-400/20 transition-all"
                          >
                            🔊 {language === "hi" ? "सुनें" : "Listen"}
                          </button>
                        </>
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
              <div className="ai-input-group flex items-center gap-2 p-3 border-t border-white/10">
                <button
                  onClick={startVoiceInput}
                  className={`p-2 rounded-full transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white/5 text-blue-200 hover:bg-white/10'}`}
                  title="Voice Input"
                >
                  {isListening ? "🛑" : "🎤"}
                </button>
                <input
                  type="text"
                  className="ai-input flex-1 bg-white/5 border-none text-white text-sm p-2 rounded-xl outline-none"
                  placeholder={language === "hi" ? "आवाज़ या टाइप करके पूछें..." : "Ask via voice or type..."}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" && handleSendMessage()
                  }
                  disabled={loading}
                />
                <button
                  className="ai-send p-2 bg-orange-500 text-white rounded-xl hover:bg-orange-400 transition-all disabled:opacity-50"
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
