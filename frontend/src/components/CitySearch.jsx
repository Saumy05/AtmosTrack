import { useState, useEffect, useRef } from "react";
import { fetchSuggestionsOpenWeather as fetchSuggestions } from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Mic, MicOff } from "lucide-react";

export default function CitySearch({ onSearch, loading, isVoiceActive }) {
  const [value, setValue] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isListening, setIsListening] = useState(false);

  const dropdownRef = useRef(null);
  const requestRef = useRef(0);

  const startVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice Search not supported in this browser.");
      return;
    }

    // Stop other instances if possible (e.g. if we have a global one)
    if (window.recognition && typeof window.recognition.stop === 'function') {
      try { window.recognition.stop(); } catch(e) {}
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    
    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error("City Search Voice Error:", event.error);
      setIsListening(false);
      if (event.error === 'not-allowed') {
        alert("Please allow microphone access for voice search.");
      }
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0])
        .map(result => result.transcript)
        .join('');
      
      setValue(transcript);
      
      if (event.results[0].isFinal) {
        onSearch(transcript);
        recognition.stop();
      }
    };

    try {
      recognition.start();
    } catch (e) {
      console.error("Failed to start city voice search:", e);
      setIsListening(false);
    }
  };

  // 🔍 Debounced fetch
  useEffect(() => {
    const currentReq = ++requestRef.current;

    const timer = setTimeout(async () => {
      const query = value.trim();

      if (query.length < 2) {
        setSuggestions([]);
        setShowDropdown(false);
        return;
      }

      try {
        const res = await fetchSuggestions(query);

        // ignore stale responses
        if (currentReq !== requestRef.current) return;

        const ranked = (res.data || []).sort((a, b) => {
          const aScore = a.name.toLowerCase().startsWith(query.toLowerCase()) ? 0 : 1;
          const bScore = b.name.toLowerCase().startsWith(query.toLowerCase()) ? 0 : 1;
          return aScore - bScore;
        });

        setSuggestions(ranked);
        setShowDropdown(true);
        setActiveIndex(-1);
      } catch {
        if (currentReq !== requestRef.current) return;
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [value]);

  // 🖱 click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ⌨️ keyboard navigation
  const handleKeyDown = (e) => {
    if (!showDropdown) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : prev
      );
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
    }

    if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        handleSelect(suggestions[activeIndex]);
      } else {
        handleSubmit(e);
      }
    }

    if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const query = value.trim();
    if (!query) return;

    onSearch(query);
    setShowDropdown(false);
  };

  const handleSelect = (s) => {
    const display = `${s.name}${s.state ? ", " + s.state : ""}, ${s.country}`;
    setValue(display);
    onSearch(s);
    setShowDropdown(false);
  };

  return (
    <div className="search-wrap" ref={dropdownRef}>
      <form className="search-form" onSubmit={handleSubmit}>
        <div className="input-with-icon">
          <Search className="search-icon" size={18} />
          <input
            className="search-input"
            type="text"
            placeholder="Search city or use Voice..."
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            onFocus={() =>
              value.trim().length >= 2 && setShowDropdown(true)
            }
          />
          {true && (
            <div className="relative flex items-center">
              <button
                type="button"
                className={`voice-search-btn ${isListening ? "listening" : ""}`}
                onClick={startVoiceSearch}
                title="Search by voice"
              >
                {isListening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              
              <AnimatePresence>
                {isListening && (
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="fixed top-0 left-0 right-0 z-[2000] flex justify-center pointer-events-none"
                  >
                    <div className="relative w-full max-w-2xl h-12 flex items-center justify-center gap-1 px-10">
                      <div className="absolute inset-0 bg-gradient-to-b from-blue-500/20 via-blue-500/5 to-transparent blur-xl" />
                      {[...Array(30)].map((_, i) => (
                        <motion.div
                          key={i}
                          animate={{ 
                            height: [4, Math.random() * 24 + 8, 4],
                            opacity: [0.3, 1, 0.3],
                          }}
                          transition={{ 
                            duration: 0.5 + Math.random() * 0.3, 
                            repeat: Infinity, 
                            delay: i * 0.05 
                          }}
                          className="w-1 bg-blue-400 rounded-full shadow-[0_0_10px_rgba(56,189,248,0.5)]"
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        <button
          className="search-btn"
          type="submit"
          disabled={loading || !value.trim()}
        >
          {loading ? "..." : "Search"}
        </button>
      </form>

      <AnimatePresence>
        {showDropdown && suggestions.length > 0 && (
          <motion.div
            className="search-dropdown"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {suggestions.map((s, index) => (
              <button
                key={`${s.name}-${s.lat}-${s.lon}`}
                className={`suggestion-item ${
                  index === activeIndex ? "active" : ""
                }`}
                onClick={() => handleSelect(s)}
                type="button"
              >
                <div className="suggestion-icon">📍</div>

                <div className="suggestion-info">
                  <span className="suggestion-name">
                    {s.name}
                    {s.state ? `, ${s.state}` : ""}
                  </span>
                  <span className="suggestion-state">
                    {s.country}
                  </span>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}