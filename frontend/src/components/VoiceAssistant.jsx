import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Volume2, VolumeX, MessageSquare, Zap } from "lucide-react";
import { useWeatherContext } from "../context/WeatherContext";
import { useNavigate } from "react-router-dom";

// Initialize Speech APIs
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;

if (recognition) {
  recognition.continuous = true;
  recognition.interimResults = true; 
  recognition.lang = "en-IN"; 
  window.recognition = recognition; // Expose for coordination
}

export default function VoiceAssistant() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [showAura, setShowAura] = useState(false);
  const { searchCity, currentData } = useWeatherContext();
  const navigate = useNavigate();

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    
    setIsSpeaking(true);
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Set language for speech synthesis based on content
    const isHindi = /[\u0900-\u097F]/.test(text);
    utterance.lang = isHindi ? "hi-IN" : "en-IN";
    
    const voices = window.speechSynthesis.getVoices();
    // Prioritize high-quality female voices for a "young girl" persona
    let voice = voices.find(v => v.lang.includes(isHindi ? "hi" : "en") && (v.name.includes("Female") || v.name.includes("Google US English") || v.name.includes("Zira") || v.name.includes("Samantha")));
    if (!voice) voice = voices.find(v => v.lang.includes(isHindi ? "hi" : "en"));
    
    if (voice) utterance.voice = voice;
    
    utterance.pitch = 1.3; // Younger tone
    utterance.rate = 1.05; // Normal speed
    
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setResponse(text);
    setTimeout(() => setResponse(""), 6000);
  }, []);

  const processCommand = useCallback((cmd) => {
    const input = cmd.toLowerCase();
    console.log("Direct Mode Processing:", input);

    // Direct Processing (No Wake-Word needed as per user request)
    setShowAura(true);
    
    // 1. Weather Queries (Hindi & English)
    if (input.includes("weather") || input.includes("मौसम") || input.includes("तापमान") || input.includes("weather in")) {
      let city = "";
      if (input.includes("in ")) city = input.split("in ")[1];
      else if (input.includes("का ")) city = input.split("का ")[0].split(" ").pop();
      else if (input.includes("में ")) city = input.split("में ")[0].split(" ").pop();
      else if (input.includes("मौसम ")) city = input.split("मौसम ")[1];

      city = city?.replace(/[^\w\s\u0900-\u097F]/gi, '').trim();

      if (city) {
        speak(input.includes("मौसम") ? `${city} का मौसम देख रही हूँ।` : `Checking weather for ${city}.`);
        searchCity(city, 7);
        return;
      }
    }

    // 2. Navigation (Hindi & English)
    if (input.includes("खोलो") || input.includes("दिखाओ") || input.includes("open") || input.includes("go to")) {
      if (input.includes("dashboard") || input.includes("डैशबोर्ड")) { 
        navigate("/dashboard"); 
        speak(input.includes("खोलो") ? "डैशबोर्ड खोल रही हूँ।" : "Opening dashboard."); 
        return; 
      }
      if (input.includes("map") || input.includes("नक्शा") || input.includes("मैप")) { 
        navigate("/maps"); 
        speak(input.includes("खोलो") ? "मैप खोल रही हूँ।" : "Opening maps."); 
        return; 
      }
      if (input.includes("prediction") || input.includes("भविष्यवाणी")) { 
        navigate("/predictions"); 
        speak("Accessing Intelligence Engine."); 
        return; 
      }
    }

    // 3. Status/Greeting
    if (input.includes("status") || input.includes("hello") || input.includes("hi") || input.includes("नमस्ते")) {
      speak("System is active. How can I help you?");
      return;
    }
  }, [speak, searchCity, navigate]);

  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!recognition) return;

    recognition.onresult = (event) => {
      const current = event.resultIndex;
      const result = event.results[current][0].transcript;
      const isFinal = event.results[current].isFinal;
      
      setTranscript(result);
      if (isFinal) {
        processCommand(result);
      }
    };

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onend = () => {
      // Automatically restart if isListening is still true and NOT speaking
      if (isListening && !isSpeaking) {
        const timer = setTimeout(() => {
          try {
            if (isListening && !isSpeaking) recognition.start();
          } catch (e) {
            console.log("Recognition restart suppressed.");
          }
        }, 300);
        return () => clearTimeout(timer);
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech Recognition Error:", event.error);
      if (event.error === 'not-allowed') {
        setIsListening(false);
        setError("Microphone access denied.");
      } else if (event.error === 'no-speech') {
        // Silently handle no-speech to keep it alive if continuous
      } else {
        setError(`Voice engine error: ${event.error}`);
        if (isListening) recognition.stop();
      }
    };

    if (isListening && !isSpeaking) {
      try {
        recognition.start();
      } catch (e) {
        console.log("Recognition already started or starting.");
      }
    } else {
      try {
        recognition.stop();
      } catch (e) {}
    }

    return () => {
      try {
        recognition.stop();
      } catch (e) {}
      window.speechSynthesis.cancel();
    };
  }, [isListening, isSpeaking, processCommand]);

  // Handle Voice for current city updates
  useEffect(() => {
    if (currentData && showAura) {
      speak(`The current temperature in ${currentData.city} is ${Math.round(currentData.temp)} degrees with ${currentData.description}.`);
      setShowAura(false);
    }
  }, [currentData, speak, showAura]);

  return (
    <>
      {/* 🔮 Top Elite Waveform / Scanning Indicator */}
      <AnimatePresence>
        {isListening && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed top-0 left-0 right-0 z-[2000] flex justify-center pointer-events-none"
          >
            <div className="relative w-full max-w-2xl h-12 flex items-center justify-center gap-1.5 px-10">
              {/* Background Glow */}
              <div className="absolute inset-0 bg-gradient-to-b from-orange-500/10 via-orange-500/5 to-transparent blur-xl" />
              
              {/* Dynamic Waveform Bars */}
              {[...Array(40)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ 
                    height: [4, Math.random() * 32 + 10, 4],
                    opacity: [0.2, 1, 0.2],
                    backgroundColor: i % 2 === 0 ? "#f97316" : "#fb923c"
                  }}
                  transition={{ 
                    duration: 0.6 + Math.random() * 0.4, 
                    repeat: Infinity, 
                    ease: "easeInOut",
                    delay: i * 0.03
                  }}
                  className="w-1.5 rounded-full shadow-[0_0_15px_rgba(249,115,22,0.6)]"
                />
              ))}
              
              <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-xl border border-orange-500/30 px-6 py-2 rounded-full shadow-2xl">
                <p className="text-white text-xs font-bold tracking-tight whitespace-nowrap">
                  {transcript || "Listening for command..."}
                </p>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-orange-500/40 to-transparent" />
            </div>
            
            {/* Top Scanning Laser Line */}
            <motion.div 
              animate={{ opacity: [0.4, 1, 0.4], x: ["-100%", "100%"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute top-0 left-0 w-1/4 h-[1px] bg-gradient-to-r from-transparent via-white to-transparent"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-24 right-8 z-[1000] flex flex-col items-end gap-3 pointer-events-none">
      {/* Response Bubble */}
      <AnimatePresence>
        {response && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="bg-slate-900/95 backdrop-blur-2xl border border-orange-500/40 p-5 rounded-3xl rounded-br-none shadow-[0_20px_50px_rgba(0,0,0,0.5)] max-w-xs mb-2 pointer-events-auto"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
              <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Atmos Intelligence</span>
            </div>
            <p className="text-sm text-white font-medium leading-relaxed">{response}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-3 pointer-events-auto">
        {/* Visualizer Aura - More Compact */}
        <AnimatePresence>
          {isListening && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-1 bg-slate-900/80 border border-white/10 px-3 py-2 rounded-2xl backdrop-blur-xl shadow-2xl"
            >
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  animate={{ height: [6, 16, 6] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                  className="w-1 bg-orange-500 rounded-full"
                />
              ))}
              <span className="text-[9px] font-black text-orange-400 uppercase tracking-widest ml-2 pr-1">Live</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Toggle Button - Moved away from edges */}
        <motion.button
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsListening(!isListening)}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-500 relative group ${
            isListening 
              ? "bg-orange-500 text-white shadow-orange-500/40" 
              : "bg-slate-900/90 text-slate-400 border border-white/10 hover:border-orange-500/50"
          }`}
        >
          {isListening ? <Mic size={20} /> : <MicOff size={20} />}
          
          <div className="absolute right-full mr-4 bg-slate-900 text-[10px] text-white px-3 py-1.5 rounded-lg border border-white/10 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
            {!recognition 
              ? "Voice not supported in this browser" 
              : error 
                ? error 
                : isListening ? "Listening..." : "Click to activate voice engine"}
          </div>

          {/* Invitation Pulse when inactive */}
          {!isListening && (
            <motion.div
              animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 rounded-2xl border-2 border-orange-500/40 pointer-events-none"
            />
          )}
          
          {/* Pulsing ring when listening */}
          {isListening && (
            <motion.div
              animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute inset-0 rounded-2xl bg-orange-500 pointer-events-none"
            />
          )}
        </motion.button>
      </div>
      </div>
    </>
  );
}
