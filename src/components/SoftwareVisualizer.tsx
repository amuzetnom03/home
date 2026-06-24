import { useEffect, useState, useRef } from "react";

export default function SoftwareVisualizer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [logs, setLogs] = useState<string[]>([
    "Initializing OpenSource Core System...",
    "Loading libvirtual_allocator.so [OK]",
    "Parsing local tokenizer dictionaries... 1024 tokens loaded",
    "Spawning sub-word tokenizer thread pool [4 threads]",
    "VIRT_KERNEL v2.40-alpha (GCC 12.2.0-virtual) #1 SMP PREEMPT_DYNAMIC",
  ]);

  const [activeToken, setActiveToken] = useState("transformer_fractional_attention");
  const [tokenParts, setTokenParts] = useState<string[]>(["trans", "former", "_", "fractional", "_", "attention"]);

  const tokenizerWords = [
    "dual_currency_blockchain",
    "fractional_matrix_attention",
    "neuro_matrix_compiler",
    "sub_word_tokenization",
    "applied_fractal_topologies",
    "proof_of_research_block_v4",
    "zero_latency_inference_weights"
  ];

  useEffect(() => {
    // Scroll to bottom helper
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    // Scrolling terminal effect
    const logPool = [
      "HOOK [syscall]: sys_clone from parent PID 9024",
      "ALLOC: [0x4f0e2a] 4096 bytes allocated for dense fractional weights",
      "COMPILE: Tokenizing code buffer (size: 148,204 bytes)",
      "INFO: Garbage collection completed in 0.04ms (recovered 128KB)",
      "RECV: block_proposal_v4 [Height: 489,102] received from peer 142.221.9",
      "MODEL: Weights delta checkpointed (SHA-256: d3f2a1b9)",
      "LIBSYNAPSE: Executing forward pass on precompiled kernels...",
      "TOKENIZER: Decomposing expression: '[Fractional Tensor]' -> [frac] [tion] [al] [ten] [sor]",
      "DB: Vacuuming IndexedDB metadata indexes [OK]",
      "RAG: File ingestion queue processed (12 records indexed successfully)",
      "NET: Dual currency stabilizer balance checked: ARTI=4.20M, VIRT=1.05M",
      "SYS: CPU thread core 0-3 load balancing: 84.1% - 71.4% - 90.2% - 66.8%"
    ];

    const logInterval = setInterval(() => {
      const nextLog = logPool[Math.floor(Math.random() * logPool.length)];
      setLogs(prev => {
        const updated = [...prev, nextLog];
        if (updated.length > 25) updated.shift();
        return updated;
      });
    }, 1200);

    // Random tokenizer simulation
    const tokenInterval = setInterval(() => {
      const nextWord = tokenizerWords[Math.floor(Math.random() * tokenizerWords.length)];
      setActiveToken(nextWord);
      // Fragment word randomly to represent "novel sub-word tokenizers"
      const size = Math.floor(3 + Math.random() * 4);
      const parts = [];
      let start = 0;
      for (let i = 0; i < size; i++) {
        const remaining = nextWord.length - start;
        if (remaining <= 0) break;
        const len = i === size - 1 ? remaining : Math.floor(1 + Math.random() * (remaining / 2 + 1));
        parts.push(nextWord.substr(start, len));
        start += len;
      }
      setTokenParts(parts);
    }, 3000);

    return () => {
      clearInterval(logInterval);
      clearInterval(tokenInterval);
    };
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full flex flex-col font-mono text-xs overflow-hidden rounded-xl bg-[#030704] border border-[#16a34a]/20 p-4">
      {/* Directory structure & status panel */}
      <div className="flex justify-between items-center bg-[#09150c] px-3 py-1.5 border-b border-[#16a34a]/30 text-[#4ade80] rounded mb-3">
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse"></span>
          VirtOS Core Shell
        </span>
        <span className="text-[10px] text-emerald-600">/sys/class/virtual/artifacts</span>
      </div>

      {/* Grid Layout of Compiler Visualization */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-0">
        
        {/* Terminal Logs (Left) */}
        <div 
          ref={containerRef}
          className="bg-black/80 border border-[#16a34a]/15 p-3 rounded overflow-y-auto max-h-full h-full flex flex-col gap-1 text-[11px] text-emerald-400 scrollbar-thin scrollbar-thumb-emerald-950"
        >
          {logs.map((log, idx) => (
            <div key={idx} className="leading-relaxed opacity-90">
              <span className="text-[#15803d] select-none mr-1.5">$</span>
              {log}
            </div>
          ))}
          <div className="text-emerald-500 animate-pulse text-[11px] mt-1">
            <span className="text-[#15803d] select-none mr-1.5">$</span>
            _
          </div>
        </div>

        {/* Live Tokenizer & Transformer Visualizer (Right) */}
        <div className="bg-[#050e07] border border-[#16a34a]/15 p-3 rounded flex flex-col justify-between min-h-0 text-[#a3e635]">
          <div className="border border-[#16a34a]/20 bg-black/40 p-2 rounded">
            <div className="text-[9px] text-[#426a17] font-bold uppercase tracking-widest mb-1.5">
              Sub-Word Tokenizer Engine
            </div>
            <div className="text-sm font-bold text-[#facc15] truncate mb-2">
              &quot;{activeToken}&quot;
            </div>
            
            <div className="text-[9px] text-gray-500 mb-1">Decomposed Sub-word Elements:</div>
            <div className="flex flex-wrap gap-1">
              {tokenParts.map((part, idx) => (
                <div 
                  key={idx} 
                  className="bg-[#1e2f18] text-[#86efac] border border-[#16a34a]/30 px-2 py-1 rounded text-[11px] font-bold animate-bounce"
                  style={{ animationDelay: `${idx * 100}ms`, animationDuration: "1.8s" }}
                >
                  [{part}]
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 my-3 bg-black/40 border border-[#16a34a]/10 p-2 rounded flex flex-col justify-center items-center text-center">
            <div className="text-[10px] text-emerald-600 uppercase tracking-widest mb-2 font-bold">
              Transformer Delta Compressions
            </div>
            <div className="w-full max-w-[200px] bg-emerald-950/40 h-2.5 rounded-full overflow-hidden border border-[#22c55e]/20">
              <div className="h-full bg-[#22c55e] transition-all duration-1000 ease-in-out" style={{ width: `${35 + Math.sin(Date.now() / 1000) * 20}%` }} />
            </div>
            <div className="text-[9px] text-gray-500 mt-2">
              Compression Ratio: <span className="text-[#facc15] font-bold">4.21x</span> (libvirtual-lz4)
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-2 text-[10px] text-emerald-500/80 bg-black/60 p-2 rounded border border-emerald-950">
            <div>
              <span className="text-gray-500 font-bold block uppercase text-[8px] tracking-wide">Compiles / Sec</span>
              <span className="text-xs font-bold text-emerald-300">4,892 hz</span>
            </div>
            <div>
              <span className="text-gray-500 font-bold block uppercase text-[8px] tracking-wide">Kernel Status</span>
              <span className="text-xs font-bold text-emerald-300">SECURE [STABLE]</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
