import React, { useState, useEffect, useRef } from "react";
import { getFiles, getLinks, IndexedFile, IndexedLink } from "./lib/indexedDB";
import AIVisualizer from "./components/AIVisualizer";
import BlockchainVisualizer from "./components/BlockchainVisualizer";
import FinanceVisualizer from "./components/FinanceVisualizer";
import SoftwareVisualizer from "./components/SoftwareVisualizer";
import ScienceVisualizer from "./components/ScienceVisualizer";
import RAGHub from "./components/RAGHub";
import ProjectMetricsChart from "./components/ProjectMetricsChart";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bot, 
  Cpu, 
  Coins, 
  TrendingUp, 
  FileCode, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Database, 
  ArrowLeft, 
  MessageSquare, 
  Send, 
  RefreshCw, 
  FileText,
  ShieldAlert,
  Mic,
  MicOff
} from "lucide-react";

// Types for Divisions and Projects
interface Project {
  title: string;
  brief: string;
  detail: string;
  metricLabel: string;
  metricValue: string;
}

interface Division {
  id: number;
  title: string;
  subtitle: string;
  icon: any;
  color: string;
  borderColor: string;
  glowColor: string;
  description: string;
  visualizer: any;
  projects: Project[];
  themeClass: string;
  badge: string;
}

const DIVISIONS: Division[] = [
  {
    id: 0,
    title: "Artificial Intelligence & Machine Learning",
    subtitle: "Cognitive Synthetics & Tokenization",
    icon: Bot,
    color: "from-indigo-600 to-cyan-500",
    borderColor: "border-indigo-500/40",
    glowColor: "shadow-indigo-500/20",
    description: "Architecting dense fractional attention models, low-entropy sub-word tokenizers, and custom multi-lingual transformer layers designed for low-latency calculations.",
    visualizer: AIVisualizer,
    themeClass: "bg-[#05020c] text-indigo-300",
    badge: "AI/ML Core",
    projects: [
      {
        title: "Project Neuromatrix",
        brief: "A dense fractional attention transformer trained on multi-lingual datasets.",
        detail: "Neuromatrix bypasses traditional token density bottlenecks by introducing attention weights that adapt fractionally based on structural expression trees. This achieves a 42% reduction in mathematical expression processing overhead.",
        metricLabel: "Attention Depth",
        metricValue: "128-Head Sparse"
      },
      {
        title: "Sub-Word Tokenizer v4",
        brief: "A proprietary tokenizer trained to compress scientific formulas and equations.",
        detail: "Built on high-entropy mathematical expressions, v4 compresses equations to highly packed sub-word tokens with negligible information loss, accelerating transformer forward passes.",
        metricLabel: "Compression Ratio",
        metricValue: "4.21x vs WordPiece"
      },
      {
        title: "Latency-Zero Inference Engine",
        brief: "WebGPU compiled transformer models for real-time edge predictions.",
        detail: "A compiled lightweight inference stack running raw float16 weight matrices directly in the browser via WebGPU pipelines, bypassing node latency entirely.",
        metricLabel: "Inference Speed",
        metricValue: "0.14ms latency"
      }
    ]
  },
  {
    id: 1,
    title: "Blockchain & Cryptocurrencies",
    subtitle: "Dual Currency Ecosystems & Verification",
    icon: Coins,
    color: "from-amber-600 to-yellow-500",
    borderColor: "border-amber-500/40",
    glowColor: "shadow-amber-500/20",
    description: "Engineering our decentralized dual-token stabilizer (ARTI & VIRT) powered by proof-of-research consensus checkpoints.",
    visualizer: BlockchainVisualizer,
    themeClass: "bg-[#0a0502] text-amber-300",
    badge: "Dual Ledger",
    projects: [
      {
        title: "Dual Currency Protocol",
        brief: "De-pegged algorithmic utility-token (ARTI) stabilized by virtual governance (VIRT).",
        detail: "ARTI functions as raw compute-gas inside the neural network execution queue, while VIRT acts as a volatility sponge, adjusting total circulation using automated liquidity bonds on a fractional reserve system.",
        metricLabel: "Stabilization Rate",
        metricValue: "99.98% accuracy"
      },
      {
        title: "Proof-of-Research Consensus",
        brief: "Mining blocks by solving verifiable scientific derivations.",
        detail: "Consensus is reached not through arbitrary SHA256 puzzles, but by calculating verifiable mathematical proofs or completing distributed neural model updates on decentralized peer machines.",
        metricLabel: "Global Hashrate",
        metricValue: "4.82 EFLOPS"
      },
      {
        title: "Zero-Knowledge Checkpointers",
        brief: "ZK-SNARK proofs of transaction histories for instant settlement.",
        detail: "Compact, mathematically sound proofs that cryptographically confirm full ledger state validity down to a single kilobyte block, allowing instant node synchronizations.",
        metricLabel: "Verify Overhead",
        metricValue: "< 3ms"
      }
    ]
  },
  {
    id: 2,
    title: "Finance, Trade & Asset Management",
    subtitle: "Quantitative Arbitrage & Synthetics",
    icon: TrendingUp,
    color: "from-emerald-600 to-teal-500",
    borderColor: "border-emerald-500/40",
    glowColor: "shadow-emerald-500/20",
    description: "Ingesting global currents, current affairs, and multi-market feeds to drive our algorithmic cross-asset sustainable yields.",
    visualizer: FinanceVisualizer,
    themeClass: "bg-[#020704] text-emerald-300",
    badge: "Quant Desk",
    projects: [
      {
        title: "Polymath Arbitrage Engine",
        brief: "Sub-millisecond smart order router covering global digital asset books.",
        detail: "Performs real-time, zero-slip price discrepancy matches across 14 separate decentralized and centralized clearing desks simultaneously using fractional model weights.",
        metricLabel: "Sustenance Yield",
        metricValue: "+24.8% APY"
      },
      {
        title: "Macro-Sentiment Analyzer",
        brief: "In-house transformer scanning global news and political affairs.",
        detail: "Ingests 4,500 news pieces and trade declarations per minute. Generates direct, low-latency market correlation maps to feed back into active market orders before tickers tick.",
        metricLabel: "Correlation Accuracy",
        metricValue: "88.4% Confidence"
      },
      {
        title: "Synthetics Collateralizer",
        brief: "Creating real-world asset proxies on-chain securely.",
        detail: "Constructs fractional collateral proxies of standard commodities and equity buckets using autonomous, oracle-verified price vaults to hedge treasury funds.",
        metricLabel: "Hedging Efficiency",
        metricValue: "99.2% Risk-Free"
      }
    ]
  },
  {
    id: 3,
    title: "Open-Source & Proprietary Software",
    subtitle: "Low-level kernels & delta tokenizers",
    icon: FileCode,
    color: "from-green-600 to-emerald-500",
    borderColor: "border-green-500/40",
    glowColor: "shadow-green-500/20",
    description: "Developing robust edge software, VirtOS system microkernels, and delta differential model compression pipelines.",
    visualizer: SoftwareVisualizer,
    themeClass: "bg-[#010502] text-green-300",
    badge: "OSS Stack",
    projects: [
      {
        title: "VirtOS Microkernel",
        brief: "An ultra-thin POSIX compliant kernel designed for edge ML devices.",
        detail: "A custom operating microkernel written entirely in Rust, featuring lock-free memory paging and a raw direct-memory interface for low-level matrix processors.",
        metricLabel: "Memory Footprint",
        metricValue: "1.4 MB Idle"
      },
      {
        title: "TokenDiff Compressor",
        brief: "Advanced delta compressor to synchronize model weights changes.",
        detail: "Uses customized sub-word mapping trees to diff model weight matrices, enabling edge devices to sync daily optimization shifts using minimal packet sizes.",
        metricLabel: "Sync Compression",
        metricValue: "12x ratio"
      },
      {
        title: "LibVirtual Algebra Core",
        brief: "High performance algebraic matrix calculations for CPU structures.",
        detail: "A low-level header-only library configured with SSE and AVX512 vectorization vectors, executing linear calculations without external C-bindings.",
        metricLabel: "FLOPS Optimization",
        metricValue: "99.8% Hardware"
      }
    ]
  },
  {
    id: 4,
    title: "Bleeding Edge Research & Application Science",
    subtitle: "Quantum Simulations & Multi-dimensional Topology",
    icon: Sparkles,
    color: "from-fuchsia-600 to-purple-500",
    borderColor: "border-fuchsia-500/40",
    glowColor: "shadow-fuchsia-500/20",
    description: "Pioneering mathematical physics, quantum state neural prediction fields, and dynamic fractal topology filtering.",
    visualizer: ScienceVisualizer,
    themeClass: "bg-[#04010b] text-fuchsia-300",
    badge: "DeepTech Science",
    projects: [
      {
        title: "Quantum State Predictor",
        brief: "Simulating sub-atomic particle decay matrices with neural fields.",
        detail: "Models molecular spin stability over 100,000 theoretical epochs. Uses fractal geometry grids to trace orbital alignments and atomic drift equations.",
        metricLabel: "State Stability",
        metricValue: "99.999% Verified"
      },
      {
        title: "Applied Fractals Signal Filter",
        brief: "Multi-dimensional fractal topologies for signal noise filtering.",
        detail: "Applies dynamic geometric transformations to chaotic radio or neural synapse inputs, isolating coherent frequency layers with zero computational delays.",
        metricLabel: "Decibel Cleanup",
        metricValue: "+42db SNR gain"
      },
      {
        title: "Prosthesis Synapse Bridge",
        brief: "Bi-directional neural communications pathways logic.",
        detail: "Translates human nervous impulse signals into direct binary commands and returns real-time haptic touch weights back via electrical current fluctuations.",
        metricLabel: "Signal Latency",
        metricValue: "0.22ms feedback"
      }
    ]
  }
];

export default function App() {
  // Navigation Phases: "welcome" | "main" | "wing"
  const [phase, setPhase] = useState<"welcome" | "main" | "wing">("welcome");
  const [experienceMode, setExperienceMode] = useState<"text" | "audio" | null>(null);
  
  // Immersive Wing states
  const [activeWingId, setActiveWingId] = useState<number | null>(null);
  const [diveAnimating, setDiveAnimating] = useState(false);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);

  // Sound & Speech settings
  const [speechVolume, setSpeechVolume] = useState(true);
  const [voiceSpeechRate, setVoiceSpeechRate] = useState(1.0); // Calibrated to 1.0 for steady, inviting pace

  // Speech Command Listener states
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Continuous hands-free Voice Chat states
  const [isChatListening, setIsChatListening] = useState(false);
  const chatRecognitionRef = useRef<any>(null);

  // Gemini Chat & RAG states
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "gemini"; content: string }[]>([]);
  const [userQuery, setUserQuery] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [isRAGOpen, setIsRAGOpen] = useState(false);

  // Speaks text aloud using Web Speech API for instant zero-latency feedback (essential for hovers)
  // Calls server-side Gemini TTS for premium audio assets when desired or as a fallback
  const speakText = async (text: string, forcePremium = false) => {
    if (!speechVolume) return;

    // Check if user specifically requested premium voice, or if we should use fallback
    if (forcePremium) {
      try {
        const res = await fetch("/api/gemini/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, voice: "Kore" }) // Uses "Kore" as the extremely steady, inviting, premium voice
        });
        const data = await res.json();
        if (data.audio) {
          const audioSrc = `data:audio/mp3;base64,${data.audio}`;
          const audio = new Audio(audioSrc);
          audio.play();
          return;
        }
      } catch (err) {
        console.warn("Server-side Gemini TTS failed, falling back to Web Speech synthesis", err);
      }
    }

    // Standard client-side Web Speech Synthesis (extremely fast, zero latency, highly reliable for hovers)
    window.speechSynthesis.cancel(); // Stop active speaking immediately
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Pick an exceptionally steady, inviting, professional female voice if available
    const voices = window.speechSynthesis.getVoices();
    const desiredVoice = voices.find(v => 
      v.name.includes("Google UK Female") ||
      v.name.includes("Google US English") || 
      v.name.includes("Samantha") ||
      v.name.includes("Zira") ||
      v.name.includes("Hazel") ||
      v.name.toLowerCase().includes("female") ||
      v.lang.startsWith("en")
    );
    if (desiredVoice) {
      utterance.voice = desiredVoice;
    }
    
    utterance.rate = voiceSpeechRate;
    utterance.pitch = 1.0; // Restored to a natural, inviting, friendly 1.0 pitch
    utterance.volume = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  // 1. Initialize Web Speech Recognition for division transitions and command triggers
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onresult = (event: any) => {
        const lastIndex = event.results.length - 1;
        const command = event.results[lastIndex][0].transcript.toLowerCase().trim();
        console.log("Universal Speech Command detected:", command);
        
        // Match specific voice command directives
        if (command.includes("enter ai") || command.includes("ai division") || command.includes("artificial intelligence") || command.includes("machine learning")) {
          handleSelectDivision(0);
        } else if (command.includes("enter blockchain") || command.includes("blockchain division") || command.includes("crypto")) {
          handleSelectDivision(1);
        } else if (command.includes("enter finance") || command.includes("finance division") || command.includes("trading") || command.includes("open trade")) {
          handleSelectDivision(2);
        } else if (command.includes("enter software") || command.includes("software division") || command.includes("open source")) {
          handleSelectDivision(3);
        } else if (command.includes("enter science") || command.includes("science division") || command.includes("quantum")) {
          handleSelectDivision(4);
        } else if (command.includes("open database") || command.includes("open control deck") || command.includes("open rag") || command.includes("show database")) {
          setIsRAGOpen(true);
          speakText("Opening research database index deck.", false);
        } else if (command.includes("close database") || command.includes("close control deck") || command.includes("close rag") || command.includes("hide database")) {
          setIsRAGOpen(false);
          speakText("Closing research database index deck.", false);
        } else if (command.includes("depart wing") || command.includes("go back") || command.includes("main menu") || command.includes("leave wing")) {
          setPhase("main");
          setActiveProject(null);
          setChatOpen(false);
          speakText("Departing research division. Back to main selector.", false);
        } else if (command.includes("open chat") || command.includes("start chat") || command.includes("open dialogue")) {
          setChatOpen(true);
          speakText("Activating core dialogue panel.", false);
        } else if (command.includes("close chat") || command.includes("hide chat") || command.includes("close dialogue")) {
          setChatOpen(false);
          speakText("Deactivating core dialogue panel.", false);
        }
      };

      rec.onerror = (err: any) => {
        console.warn("Speech recognition error:", err);
      };

      rec.onend = () => {
        // Automatically restart command listener if toggled active
        if (isVoiceListening) {
          try {
            rec.start();
          } catch (e) {}
        }
      };

      recognitionRef.current = rec;
    }
  }, [isVoiceListening]);

  // Clean active speech processes on unmount
  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
        chatRecognitionRef.current?.stop();
      } catch (e) {}
    };
  }, []);

  const toggleVoiceListening = () => {
    if (!speechSupported) return;
    if (isVoiceListening) {
      setIsVoiceListening(false);
      recognitionRef.current?.stop();
      speakText("Voice command listener offline.", false);
    } else {
      setIsVoiceListening(true);
      // Ensure hands-free chat listener doesn't overlap
      if (isChatListening) {
        setIsChatListening(false);
        chatRecognitionRef.current?.stop();
      }
      setTimeout(() => {
        try {
          recognitionRef.current?.start();
          speakText("Voice command listener online. Say: Enter AI division, or: Open database.", false);
        } catch (err) {
          console.error(err);
        }
      }, 200);
    }
  };

  // Hands-free continuous chat voice helper
  const toggleChatVoiceListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      speakText("Your browser does not support audio speech recognition features.", false);
      return;
    }

    if (isChatListening) {
      setIsChatListening(false);
      chatRecognitionRef.current?.stop();
      speakText("Hands-free speech chat disabled.", false);
    } else {
      setIsChatListening(true);
      // Turn off universal voice commands while talking to chat
      if (isVoiceListening) {
        setIsVoiceListening(false);
        recognitionRef.current?.stop();
      }

      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onresult = async (event: any) => {
        const spokenText = event.results[0][0].transcript;
        if (spokenText.trim()) {
          setUserQuery(spokenText);
          speakText("Synaptic query registered. Analyzing.", false);
          await submitDirectQuery(spokenText);
        }
      };

      rec.onend = () => {
        setIsChatListening(false);
      };

      rec.onerror = (err: any) => {
        console.warn("Chat speech recognition error:", err);
        setIsChatListening(false);
      };

      chatRecognitionRef.current = rec;
      rec.start();
    }
  };

  // Trigger login transition and speech greeting
  const handleLogin = (mode: "text" | "audio") => {
    setExperienceMode(mode);
    setPhase("main");
    
    if (mode === "audio") {
      // Small timeout to allow the browser audio channel to register fully after click
      setTimeout(() => {
        speakText("Welcome to Artifact Virtual. Navigation console ready.", true);
      }, 300);
    }
  };

  // Triggers Dive Zoom animation and switches Wing phase
  const handleSelectDivision = (divisionId: number) => {
    setDiveAnimating(true);
    setActiveWingId(divisionId);
    setActiveProject(null); // Reset active project
    setChatOpen(false); // Reset chat bubble

    // Speak division name if in audio mode
    if (experienceMode === "audio" || isVoiceListening) {
      const div = DIVISIONS.find(d => d.id === divisionId);
      if (div) {
        speakText(`Entering division: ${div.title}. Aligning visual parameters.`, false);
      }
    }

    setTimeout(() => {
      setPhase("wing");
      setDiveAnimating(false);
    }, 1200); // Wait for the dive zoom transition
  };

  // Speaks project on hover
  const handleProjectHover = (project: Project | null) => {
    setHoveredProject(project);
    if (project && (experienceMode === "audio" || isVoiceListening)) {
      speakText(`${project.title}. ${project.brief}`, false);
    }
  };

  // Handles actual query submissions securely using Gemini 2.5 Flash free model on the backend
  const submitDirectQuery = async (userMsg: string) => {
    if (!userMsg.trim() || chatLoading) return;

    setChatLoading(true);
    setChatMessages(prev => [...prev, { role: "user", content: userMsg }]);

    try {
      // 1. Fetch user's indexed database context (RAG on IndexedDB)
      const indexedFiles = await getFiles();
      const indexedLinks = await getLinks();

      let ragContext = "";
      indexedFiles.forEach(f => {
        ragContext += `File: ${f.name}\nContent:\n${f.content}\n---\n`;
      });
      indexedLinks.forEach(l => {
        ragContext += `Resource Link: ${l.title} (${l.url})\nAbstract: ${l.description}\nContent:\n${l.content}\n---\n`;
      });

      // Include active project data as primary grounding
      let projectGrounding = "";
      if (activeProject) {
        projectGrounding = `ACTIVE CONTEXT PROJECT: ${activeProject.title}\nBrief: ${activeProject.brief}\nSpecs:\n${activeProject.detail}\nMetric: ${activeProject.metricLabel} -> ${activeProject.metricValue}\n`;
      } else if (activeWingId !== null) {
        const currentDiv = DIVISIONS.find(d => d.id === activeWingId);
        projectGrounding = `ACTIVE CONTEXT DIVISION: ${currentDiv?.title}\nOverview: ${currentDiv?.description}\n`;
      }

      const contextPayload = `${projectGrounding}\nUser Indexed Files Database (IndexedDB):\n${ragContext}`;

      // Assemble conversation history formatted for the backend api
      const messageHistory = chatMessages.slice(-6).map(m => ({
        role: m.role === "user" ? "user" : "model",
        content: m.content
      }));

      // 2. Call backend chat proxy which keeps API key server-side secure
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          context: contextPayload,
          history: messageHistory
        })
      });

      const data = await response.json();

      if (data.text) {
        setChatMessages(prev => [...prev, { role: "gemini", content: data.text }]);
        // If voice mode is active or user is using hands-free voice chat, speak back response
        if (experienceMode === "audio" || isChatListening || isVoiceListening) {
          speakText(data.text, false);
        }
      } else {
        setChatMessages(prev => [...prev, { role: "gemini", content: "Apologies, my cognitive synapses encountered an internal telemetry error." }]);
      }
    } catch (err: any) {
      console.error(err);
      setChatMessages(prev => [...prev, { role: "gemini", content: "Error connecting to the Artifact Virtual core consciousness. Please verify server connectivity." }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuery.trim() || chatLoading) return;
    const query = userQuery;
    setUserQuery("");
    await submitDirectQuery(query);
  };

  const currentDivision = activeWingId !== null ? DIVISIONS.find(d => d.id === activeWingId) : null;
  const ActiveVisualizer = currentDivision?.visualizer;

  return (
    <div className="relative min-h-screen w-full bg-[#03010a] text-gray-100 flex flex-col justify-between overflow-x-hidden font-sans select-none selection:bg-indigo-500/30">
      
      {/* Sexy Floating Ambient Glowing Auroras in the Background (No Checkers, Grids or Boxes) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className={`absolute top-[5%] left-[10%] w-[550px] h-[550px] rounded-full blur-[140px] animate-blob-1 transition-all duration-1000 ${
          phase === "wing" ? "bg-fuchsia-600/10" : "bg-indigo-600/10"
        }`}></div>
        <div className={`absolute bottom-[10%] right-[10%] w-[600px] h-[600px] rounded-full blur-[150px] animate-blob-2 transition-all duration-1000 ${
          phase === "wing" ? "bg-cyan-600/8" : "bg-emerald-600/6"
        }`}></div>
        <div className="absolute top-[40%] left-[45%] -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] rounded-full bg-pink-500/4 blur-[160px] animate-blob-3 animate-pulse-soft"></div>
      </div>

      {/* Outer Glow Header (Universal Controls) */}
      <header className="relative w-full z-30 bg-[#05030e]/60 backdrop-blur-md border-b border-white/5 py-3 px-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div 
            onClick={() => {
              if (phase !== "welcome") {
                setPhase("welcome");
                setActiveWingId(null);
                setActiveProject(null);
              }
            }} 
            className="cursor-pointer group flex items-center gap-2.5"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-pink-500 flex items-center justify-center text-white font-mono font-black shadow-lg shadow-indigo-500/10 group-hover:scale-105 transition-transform">
              AV
            </div>
            <div>
              <span className="font-sans font-black tracking-tight text-white group-hover:text-indigo-400 transition-colors">ARTIFACT VIRTUAL</span>
              <span className="hidden sm:inline-block font-mono text-[9px] text-gray-500 bg-white/5 border border-white/5 rounded px-1.5 py-0.5 ml-2.5">INTELLIGENT SUITE</span>
            </div>
          </div>
        </div>

        {/* Diagnostic Settings & Controls */}
        <div className="flex items-center gap-2.5">
          {/* Universal Voice Command Listener button */}
          {speechSupported && (
            <button
              onClick={toggleVoiceListening}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-mono transition-all cursor-pointer ${
                isVoiceListening 
                  ? "bg-rose-950/60 border-rose-500 text-rose-300 shadow-lg shadow-rose-500/10" 
                  : "bg-white/5 border-white/10 text-gray-400 hover:text-white hover:border-white/20"
              }`}
              title={isVoiceListening ? "Deactivate Universal Voice Commands" : "Activate Universal Voice Commands"}
            >
              {isVoiceListening ? (
                <>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                  </span>
                  <Mic className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                  <span className="font-bold tracking-wider">VOICE ACTIVE</span>
                </>
              ) : (
                <>
                  <MicOff className="w-3.5 h-3.5" />
                  <span>VOICE CONTROL</span>
                </>
              )}
            </button>
          )}

          {/* IndexedDB Status indicators */}
          <button
            onClick={() => setIsRAGOpen(!isRAGOpen)}
            className={`flex items-center gap-2 font-mono text-[10px] border px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              isRAGOpen 
                ? "bg-indigo-950/60 border-indigo-500 text-indigo-300"
                : "bg-white/5 border-white/10 hover:border-indigo-500/30 text-gray-400 hover:text-white"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span className="hidden md:inline">INDEXING CONTROL DECK</span>
            <span className="md:hidden">RAG</span>
          </button>

          {/* Voice controls */}
          <button
            onClick={() => {
              setSpeechVolume(!speechVolume);
              if (speechVolume) {
                window.speechSynthesis.cancel();
              }
            }}
            className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors text-gray-300 hover:text-white cursor-pointer"
            title={speechVolume ? "Mute Synthesizer" : "Unmute Synthesizer"}
          >
            {speechVolume ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4 text-gray-500" />}
          </button>
        </div>
      </header>

      {/* RAG Diagnostics Control Panel Overlay */}
      {isRAGOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl h-[85vh] flex flex-col relative animate-in fade-in-50 zoom-in-95 duration-200">
            <button 
              onClick={() => setIsRAGOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white font-mono font-bold text-lg bg-slate-800/80 hover:bg-slate-700 p-2 rounded-lg leading-none z-10"
            >
              ×
            </button>
            <RAGHub />
          </div>
        </div>
      )}
      {/* Deep Immersive Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col justify-center relative min-h-[500px]">
        
        <AnimatePresence mode="wait">
          {/* ----------------- PHASE 1: WELCOME SCREEN ----------------- */}
          {phase === "welcome" && (
            <motion.div 
              key="welcome"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="w-full max-w-xl mx-auto text-center py-10 flex flex-col items-center gap-8 relative z-10"
            >
              <div className="absolute inset-0 bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none select-none"></div>

              {/* Futuristic spinning structural core */}
              <div className="relative w-40 h-40 flex items-center justify-center mb-4">
                <div className="absolute inset-0 rounded-full border border-dashed border-indigo-500/20 animate-spin" style={{ animationDuration: "12s" }}></div>
                <div className="absolute w-32 h-32 rounded-full border border-pink-500/15 animate-spin" style={{ animationDuration: "8s", animationDirection: "reverse" }}></div>
                <div className="absolute w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500/20 to-pink-500/20 blur-xl animate-pulse"></div>
                <Cpu className="w-10 h-10 text-indigo-400 animate-pulse" />
              </div>

              <div>
                <h1 className="font-sans font-black text-3xl sm:text-5xl tracking-tight text-white leading-none">
                  ARTIFACT VIRTUAL
                </h1>
                <p className="mt-3 text-slate-400 text-xs sm:text-sm max-w-md mx-auto font-mono uppercase tracking-widest leading-relaxed">
                  Scientific & Cryptographic Polymath Suite
                </p>
              </div>

              <p className="text-gray-400 text-sm max-w-md leading-relaxed">
                Explore custom pre-compiled models, algorithmic asset systems, sub-word tokens, and molecular physics inside sequentially synthesized local browser environments.
              </p>

              {/* Selection modes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mt-4 font-mono">
                <button
                  onClick={() => handleLogin("text")}
                  className="group relative bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 p-5 rounded-xl text-left transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer shadow-lg"
                >
                  <div className="text-xs text-slate-500 group-hover:text-slate-400 uppercase tracking-widest font-bold mb-1">Standard Console</div>
                  <div className="text-sm font-bold text-slate-200 group-hover:text-indigo-400 transition-colors">TEXT BASED SUITE</div>
                  <p className="text-[11px] text-slate-500 leading-relaxed mt-2 font-sans">
                    High-efficiency navigation, structural text cards, and local RAG diagnostics.
                  </p>
                </button>

                <button
                  onClick={() => handleLogin("audio")}
                  className="group relative bg-[#090518] hover:bg-[#120a2e] border border-indigo-950 hover:border-indigo-800 p-5 rounded-xl text-left transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer shadow-xl shadow-indigo-500/5"
                >
                  <div className="text-xs text-indigo-500/80 group-hover:text-indigo-400 uppercase tracking-widest font-bold mb-1">Voice Integrated</div>
                  <div className="text-sm font-bold text-pink-400 group-hover:text-indigo-400 transition-colors flex items-center gap-1.5">
                    AUDIO BASED EXPERIENCE
                    <Volume2 className="w-4 h-4 text-pink-500 animate-pulse" />
                  </div>
                  <p className="text-[11px] text-indigo-300/60 leading-relaxed mt-2 font-sans">
                    Interactive voiceovers on hover, low-latency Gemini speeches, and spoken project briefs.
                  </p>
                </button>
              </div>

              <div className="text-[10px] text-slate-600 font-mono uppercase tracking-widest mt-6">
                Authenticated Session: ali.shakil@artifactvirtual.com
              </div>
            </motion.div>
          )}

          {/* ----------------- PHASE 2: MAIN DIVISION SELECTOR ----------------- */}
          {phase === "main" && (
            <motion.div 
              key="main"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.1, filter: "blur(8px)" }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className={`w-full transition-all duration-700 ${diveAnimating ? "scale-[2.5] opacity-0 blur-lg pointer-events-none" : "scale-100 opacity-100"}`}
            >
              
              {/* Header Text */}
              <div className="text-center mb-10">
                <h2 className="text-2xl sm:text-3xl font-sans font-extrabold text-white tracking-tight">
                  VIRTUAL DIVISIONS
                </h2>
                <p className="font-mono text-[10px] text-indigo-400 uppercase tracking-widest mt-1.5">
                  Select your sector to dive into the generated environment
                </p>
              </div>

              {/* Split layout: left wings, center visual core, right wings */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left Column (Divisions 0, 1, 2) */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  {DIVISIONS.slice(0, 3).map((div) => {
                    const DivIcon = div.icon;
                    return (
                      <div
                        key={div.id}
                        onClick={() => handleSelectDivision(div.id)}
                        className={`group bg-slate-950/60 hover:bg-slate-900 border ${div.borderColor} p-5 rounded-xl cursor-pointer hover:scale-[1.02] transition-all hover:shadow-xl ${div.glowColor} relative overflow-hidden`}
                      >
                        <div className={`absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b ${div.color}`}></div>
                        <div className="flex items-start gap-4">
                          <div className="p-3 rounded-lg bg-white/5 border border-white/5 text-indigo-400 group-hover:text-white transition-colors">
                            <DivIcon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <span className="inline-block font-mono text-[8px] bg-white/5 text-gray-400 border border-white/10 px-2 py-0.5 rounded uppercase tracking-wider mb-2 font-bold">
                              {div.badge}
                            </span>
                            <h3 className="text-[15px] font-sans font-bold text-white tracking-tight group-hover:text-indigo-400 transition-colors">
                              {div.title}
                            </h3>
                            <p className="text-xs text-gray-400 line-clamp-2 mt-1.5 leading-relaxed font-sans font-light">
                              {div.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Central Holographic Core representation */}
                <div className="lg:col-span-2 hidden lg:flex flex-col items-center justify-center">
                  <div className="relative w-44 h-44 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border border-dashed border-indigo-500/20 animate-spin" style={{ animationDuration: "16s" }}></div>
                    <div className="absolute w-36 h-36 rounded-full border border-emerald-500/20 animate-spin" style={{ animationDuration: "12s", animationDirection: "reverse" }}></div>
                    <div className="absolute w-28 h-28 rounded-full border border-amber-500/20 animate-spin" style={{ animationDuration: "10s" }}></div>
                    <div className="absolute w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500/20 to-emerald-500/20 blur-xl animate-pulse"></div>
                    <Sparkles className="w-8 h-8 text-indigo-400/80 animate-bounce" />
                  </div>
                </div>

                {/* Right Column (Divisions 3, 4) */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  {DIVISIONS.slice(3, 5).map((div) => {
                    const DivIcon = div.icon;
                    return (
                      <div
                        key={div.id}
                        onClick={() => handleSelectDivision(div.id)}
                        className={`group bg-slate-950/60 hover:bg-slate-900 border ${div.borderColor} p-5 rounded-xl cursor-pointer hover:scale-[1.02] transition-all hover:shadow-xl ${div.glowColor} relative overflow-hidden`}
                      >
                        <div className={`absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b ${div.color}`}></div>
                        <div className="flex items-start gap-4">
                          <div className="p-3 rounded-lg bg-white/5 border border-white/5 text-indigo-400 group-hover:text-white transition-colors">
                            <DivIcon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <span className="inline-block font-mono text-[8px] bg-white/5 text-gray-400 border border-white/10 px-2 py-0.5 rounded uppercase tracking-wider mb-2 font-bold">
                              {div.badge}
                            </span>
                            <h3 className="text-[15px] font-sans font-bold text-white tracking-tight group-hover:text-indigo-400 transition-colors">
                              {div.title}
                            </h3>
                            <p className="text-xs text-gray-400 line-clamp-2 mt-1.5 leading-relaxed font-sans font-light">
                              {div.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Local Storage diagnostic summary widget (highly cohesive) */}
                  <div 
                    onClick={() => setIsRAGOpen(true)}
                    className="bg-indigo-950/25 border border-indigo-900/40 p-4 rounded-xl cursor-pointer hover:bg-indigo-900/20 hover:border-indigo-500/30 transition-all flex items-center justify-between gap-4 font-mono text-[11px]"
                  >
                    <div className="flex items-center gap-3">
                      <Database className="w-5 h-5 text-indigo-400 flex-shrink-0 animate-pulse" />
                      <div>
                        <span className="text-white block font-bold text-[11px]">COGNITIVE RAG CONSOLE</span>
                        <span className="text-slate-500 text-[9px] uppercase">Click to configure IndexedDB links</span>
                      </div>
                    </div>
                    <span className="bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 px-2.5 py-1 rounded text-[10px] hover:text-white">
                      OPEN
                    </span>
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {/* ----------------- PHASE 3: IMMERSIVE WING ENVIRONMENT ----------------- */}
          {phase === "wing" && currentDivision && (
            <motion.div 
              key="wing"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="flex flex-col gap-6 h-full relative z-10"
            >
              
              {/* Top Back-Nav Navigation & Telemetry row */}
              <div className="flex flex-wrap justify-between items-center bg-black/60 backdrop-blur border border-white/5 rounded-xl p-4 gap-4">
                <button
                  onClick={() => {
                    setPhase("main");
                    setActiveProject(null);
                    setChatOpen(false);
                  }}
                  className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-lg text-xs font-mono text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  DEPART WING
                </button>
                
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="text-gray-500">REALM:</span>
                  <span className="text-white font-bold bg-white/5 border border-white/10 px-3 py-1 rounded-md uppercase tracking-wider">
                    {currentDivision.title}
                  </span>
                </div>
              </div>

              {/* Immersive Theme Workspace */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[420px]">
                
                {/* Dynamic canvas visualizer (Columns 1 to 7) */}
                <div className="lg:col-span-7 border border-white/5 rounded-2xl relative min-h-[250px] lg:min-h-[420px] overflow-hidden flex flex-col justify-end bg-black">
                  {ActiveVisualizer && <ActiveVisualizer />}
                  
                  {/* Visualizer Floating Overlay */}
                  <div className="absolute top-4 left-4 bg-black/60 backdrop-blur border border-white/10 p-3 rounded-xl font-mono text-[10px] text-gray-400 max-w-[200px] pointer-events-none select-none z-10">
                    <div className="text-[#a78bfa] font-bold uppercase mb-1">Wing Telemetry</div>
                    <div>CPU: 28.1% • RAM: 14%</div>
                    <div>Thread ID: sys_virt_02</div>
                    <div className="text-emerald-400 mt-1.5 uppercase font-bold text-[8px]">SEQUENTIAL THEME COMPILING...</div>
                  </div>
                </div>

                {/* Project workspace section & Work listing (Columns 8 to 12) */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  
                  {/* Wing Bio */}
                  <div className="bg-slate-950/60 border border-white/5 p-4 rounded-2xl flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-mono text-[9px] uppercase tracking-wider font-bold">
                        Division Abstract
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed font-sans font-light">
                      {currentDivision.description}
                    </p>
                  </div>

                  {/* Projects lists */}
                  <div className="bg-slate-950/60 border border-white/5 p-4 rounded-2xl flex-1 flex flex-col gap-3 min-h-[200px]">
                    <div className="font-mono text-[11px] text-slate-500 uppercase tracking-widest border-b border-white/5 pb-2">
                      Available Projects ({currentDivision.projects.length})
                    </div>

                    <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[250px]">
                      {currentDivision.projects.map((proj, idx) => {
                        const isHovered = hoveredProject?.title === proj.title;
                        const isSelected = activeProject?.title === proj.title;
                        return (
                          <div
                            key={idx}
                            onMouseEnter={() => handleProjectHover(proj)}
                            onMouseLeave={() => handleProjectHover(null)}
                            onClick={() => {
                              setActiveProject(proj);
                              // Auto open chat bubble for project-specific Q&A
                              setChatOpen(true);
                              setChatMessages([
                                { role: "gemini", content: `Greetings. I am the cognitive model for ${proj.title}. You may ask any question about this project's parameters or upload workspace files via the INDEXING Hub to integrate into my context.` }
                              ]);
                            }}
                            className={`p-3.5 border rounded-xl cursor-pointer transition-all ${
                              isSelected
                                ? "bg-indigo-600/10 border-indigo-500 shadow-md shadow-indigo-500/5"
                                : "bg-black/30 border-white/5 hover:bg-white/5 hover:border-white/10"
                            }`}
                          >
                            <div className="flex justify-between items-center">
                              <h4 className={`text-sm font-sans font-bold tracking-tight ${isSelected ? "text-indigo-400" : "text-white"}`}>
                                {proj.title}
                              </h4>
                              <span className="font-mono text-[10px] text-slate-500">
                                0{idx + 1}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 font-sans mt-1 line-clamp-1 leading-normal font-light">
                              {proj.brief}
                            </p>
                            {/* Metrics row */}
                            <div className="flex gap-4 font-mono text-[9px] text-slate-500 mt-2.5 pt-2 border-t border-white/5">
                              <span>{proj.metricLabel.toUpperCase()}: <strong className="text-indigo-400">{proj.metricValue}</strong></span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

              </div>

              {/* Selected Project Full detail view & Gemini Chat Integrator block */}
              {activeProject && (
                <div className="bg-slate-950/80 border border-white/5 rounded-2xl p-5 mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
                  
                  {/* Details (Cols 1 to 4) */}
                  <div className="lg:col-span-4 flex flex-col justify-between gap-4">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping"></span>
                        <span className="font-mono text-[10px] text-indigo-400 uppercase tracking-widest font-bold">Active Specification</span>
                      </div>
                      <h3 className="font-sans font-black text-xl text-white tracking-tight">{activeProject.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans font-light">
                        {activeProject.detail}
                      </p>
                    </div>
                    
                    {/* Local Database grounded indicators */}
                    <div className="flex flex-col gap-1.5 border-t border-white/5 pt-3 text-[11px] font-mono">
                      <div className="flex items-center gap-2">
                        <Database className="w-4 h-4 text-emerald-400" />
                        <span className="text-slate-400">RAG Grounding:</span>
                      </div>
                      <span className="text-emerald-400 font-bold uppercase bg-emerald-950/40 border border-emerald-800/40 px-2.5 py-1 rounded text-[10px] text-center w-full">
                        ACTIVE (IndexedDB Ingested)
                      </span>
                    </div>
                  </div>

                  {/* Dynamic Performance Metrics Recharts Chart (Cols 5 to 8) */}
                  <div className="lg:col-span-4 flex flex-col bg-[#05030e]/40 border border-white/5 rounded-xl p-4 min-h-[250px] justify-between">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2 mb-2">
                      <div className="flex items-center gap-2 font-mono text-[10px] text-indigo-400 font-bold">
                        <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
                        PERFORMANCE TELEMETRY
                      </div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase">{activeProject.metricLabel}</span>
                    </div>
                    
                    <div className="flex-1 w-full min-h-[140px] flex items-center justify-center">
                      <ProjectMetricsChart project={activeProject} color={currentDivision.color} />
                    </div>

                    <div className="text-[9.5px] font-mono text-slate-500 text-center leading-normal pt-1">
                      Sequential live telemetry updates captured every 1500ms
                    </div>
                  </div>

                  {/* Gemini Chat Sphere block (Cols 9 to 12) */}
                  <div className="lg:col-span-4 flex flex-col border border-white/5 bg-black/40 rounded-xl p-4 h-[280px]">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2 mb-2">
                      <div className="flex items-center gap-2 font-mono text-[10px] text-pink-400">
                        <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse"></span>
                        CORE DIALOG CONSOLE
                      </div>
                      {/* Integrated hands-free voice chat toggle button */}
                      <button
                        type="button"
                        onClick={toggleChatVoiceListening}
                        className={`p-1 px-2.5 rounded-md border text-[9px] font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                          isChatListening 
                            ? "bg-rose-950/60 border-rose-500 text-rose-300 animate-pulse" 
                            : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                        }`}
                      >
                        {isChatListening ? (
                          <>
                            <Mic className="w-3 h-3 text-rose-400 animate-bounce" />
                            <span>TALKING</span>
                          </>
                        ) : (
                          <>
                            <Mic className="w-3 h-3" />
                            <span>TALK</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Messages list */}
                    <div className="flex-1 overflow-y-auto flex flex-col gap-3.5 pr-1.5 text-xs font-sans select-text scrollbar-thin scrollbar-thumb-zinc-900 mb-2">
                      {chatMessages.map((msg, idx) => (
                        <div key={idx} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                          <div className={`font-mono text-[9px] text-gray-500 uppercase tracking-wide mb-1`}>
                            {msg.role === "user" ? "You" : "Artifact AI"}
                          </div>
                          <div className={`p-2.5 rounded-xl max-w-[85%] leading-relaxed ${
                            msg.role === "user"
                              ? "bg-indigo-600 text-white rounded-tr-none"
                              : "bg-slate-900 border border-white/5 text-slate-200 rounded-tl-none font-light"
                          }`}>
                            {msg.content}
                          </div>
                        </div>
                      ))}
                      {chatLoading && (
                        <div className="flex items-center gap-2 text-slate-500 font-mono text-[10px] py-1.5 animate-pulse">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-pink-400" />
                          COMPILING SYLLABLES...
                        </div>
                      )}
                    </div>

                    {/* Message Input Form */}
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ask the project consciousness..."
                        value={userQuery}
                        onChange={(e) => setUserQuery(e.target.value)}
                        className="flex-1 bg-slate-950/80 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-sans"
                      />
                      <button
                        type="submit"
                        disabled={chatLoading}
                        className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white p-2 rounded-lg cursor-pointer flex items-center justify-center transition-colors"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </div>

                </div>
              )}

            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Futuristic status bar / Footer */}
      <footer className="w-full bg-black/40 border-t border-white/5 py-3 px-6 flex flex-wrap justify-between items-center text-gray-500 font-mono text-[10px] tracking-wide relative z-10 gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>SYSTEM GATEWAY STABLE</span>
        </div>
        <div>
          <span>PORT INGRESS: 3000 (HTTPS)</span>
          <span className="mx-2.5">•</span>
          <span>© 2026 ARTIFACT VIRTUAL COLLECTIVE</span>
        </div>
      </footer>

    </div>
  );
}
