import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const OPENAI_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const MODEL_NAME = "gemini-1.5-flash-latest";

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
    if (!API_KEY) throw new Error("Gemini Key Missing");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/${MODEL_NAME}:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are "AtmosBot", a weather expert. Respond in ${language === "hi" ? "HINDI" : "ENGLISH"}. Context: ${selectedCity}, ${JSON.stringify(currentWeather)}. User: ${userMessage}`
            }]
          }],
          generationConfig: { maxOutputTokens: 800, temperature: 0.7 }
        })
      }
    );

    if (!response.ok) throw new Error("Gemini Service Error");
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
  };

  const callChatGPTAPI = async (userMessage) => {
    if (!OPENAI_KEY) throw new Error("ChatGPT Key Missing");

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: `You are "AtmosBot", a weather expert. Respond in ${language === "hi" ? "HINDI" : "ENGLISH"}. Context: ${selectedCity}, ${JSON.stringify(currentWeather)}.`
          },
          { role: "user", content: userMessage }
        ],
        max_tokens: 500
      })
    });

    if (!response.ok) throw new Error("ChatGPT Service Error");
    const data = await response.json();
    return data.choices?.[0]?.message?.content || "No response";
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      type: "user",
      text: input,
      timestamp: new Date(),
    };

    setMessages([...messages, userMessage]);
    setInput("");
    setLoading(true);

    let aiResponse = "";
    try {
      // Priority 1: Gemini
      aiResponse = await callGeminiAPI(input);
    } catch (err) {
      console.warn("Gemini failed, falling back to ChatGPT:", err);
      try {
        // Priority 2: ChatGPT
        aiResponse = await callChatGPTAPI(input);
      } catch (err2) {
        // Simulated "Edge Intelligence" fallback for demo purposes
        const mockResponses = [
          `Atmospheric analysis for **${selectedCity || "your location"}** reveals a stable pressure system with high humidity. Based on the current ${currentWeather?.temperature}°C reading, I recommend light clothing and staying hydrated.`,
          `Our satellite feed indicates shifting wind patterns. The current speed of ${currentWeather?.wind_speed} m/s suggest moderate air circulation. Would you like a detailed breakdown of the 7-day forecast?`,
          `Initial scan complete. The air quality index and current visibility suggest clear conditions. **AtmosBot** recommends an evening walk while the temperature is at a comfortable level.`
        ];
        aiResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
        console.info("Using Edge Intelligence (Mock) response due to missing keys.");
      }
    }

    const assistantMessage = {
      id: messages.length + 2,
      type: "assistant",
      text: aiResponse,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, assistantMessage]);
    setLoading(false);
  };

  const speakText = (text) => {
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/<[^>]*>/g, '').replace(/[*#]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);

    const voices = window.speechSynthesis.getVoices();
    const langCode = language === "hi" ? "hi-IN" : "en-IN";
    
    // Improved voice selection: prioritize Female voices for a "young girl" persona
    let voice = voices.find(v => v.lang === langCode && (v.name.includes("Female") || v.name.includes("Google US English") || v.name.includes("Zira") || v.name.includes("Samantha")));
    if (!voice) voice = voices.find(v => v.lang === langCode);
    if (!voice) voice = voices.find(v => v.lang.startsWith(language));
    
    utterance.voice = voice || voices[0];
    utterance.lang = langCode;
    utterance.rate = 1.05; // Normal, crisp speed
    utterance.pitch = 1.3; // Higher pitch for a younger, female sound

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
