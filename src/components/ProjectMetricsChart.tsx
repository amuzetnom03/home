import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid
} from "recharts";

interface Project {
  title: string;
  brief: string;
  detail: string;
  metricLabel: string;
  metricValue: string;
}

interface ProjectMetricsChartProps {
  project: Project;
  color: string; // Tailwind color name like 'indigo', 'emerald', etc.
}

export default function ProjectMetricsChart({ project, color }: ProjectMetricsChartProps) {
  // Determine chart type and mock data based on project title
  const title = project.title.toLowerCase();

  // Helper to resolve color Hex code based on division color
  const getChartColor = () => {
    if (color.includes("indigo")) return "#6366f1";
    if (color.includes("amber")) return "#f59e0b";
    if (color.includes("emerald")) return "#10b981";
    if (color.includes("green")) return "#22c55e";
    if (color.includes("fuchsia")) return "#d946ef";
    return "#3b82f6";
  };

  const chartColor = getChartColor();

  // Custom tooltips to look exceptionally modern and matches our dark theme
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0b0816]/95 border border-white/10 p-3 rounded-lg font-mono text-[10px] shadow-2xl backdrop-blur-md">
          <p className="text-gray-400 font-bold mb-1 uppercase tracking-wider">{label}</p>
          {payload.map((item: any, idx: number) => (
            <p key={idx} style={{ color: item.color }} className="font-bold flex items-center gap-1.5">
              <span>{item.name}:</span>
              <span>{item.value}{item.unit || ""}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // --- 1. AI DIVISION ---
  if (title.includes("neuromatrix")) {
    const data = [
      { name: "Heads 1-16", attention: 95, sparsity: 85 },
      { name: "Heads 17-32", attention: 88, sparsity: 78 },
      { name: "Heads 33-48", attention: 92, sparsity: 82 },
      { name: "Heads 49-64", attention: 76, sparsity: 60 },
      { name: "Heads 65-80", attention: 84, sparsity: 72 },
      { name: "Heads 81-96", attention: 90, sparsity: 80 },
      { name: "Heads 97-112", attention: 93, sparsity: 85 },
      { name: "Heads 113-128", attention: 99, sparsity: 91 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>Fractional Attention Density</span>
          <span className="text-indigo-400 font-bold">128-Head Sparse Grid</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="attention" name="Attention Level" unit="%" stroke={chartColor} fillOpacity={0.15} fill={`url(#grad-${color})`} strokeWidth={2} />
              <Area type="monotone" dataKey="sparsity" name="Sparsity Ratio" unit="%" stroke="#ec4899" fillOpacity={0.05} fill="url(#grad-pink)" strokeWidth={1} strokeDasharray="3 3" />
              <defs>
                <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColor} stopOpacity={0.4}/>
                  <stop offset="95%" stopColor={chartColor} stopOpacity={0.01}/>
                </linearGradient>
                <linearGradient id="grad-pink" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ec4899" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#ec4899" stopOpacity={0.01}/>
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (title.includes("tokenizer")) {
    const data = [
      { name: "WordPiece", ratio: 1.0, size: 100 },
      { name: "BPE", ratio: 1.25, size: 80 },
      { name: "SentencePiece", ratio: 1.82, size: 55 },
      { name: "Artifact v4", ratio: 4.21, size: 23 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>Compression Performance</span>
          <span className="text-cyan-400 font-bold">4.21x vs Baseline</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="ratio" name="Compression Factor" unit="x" fill={chartColor} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (title.includes("latency-zero")) {
    const data = [
      { name: "128t", WebGPU: 0.05, CPU: 1.2 },
      { name: "512t", WebGPU: 0.08, CPU: 2.8 },
      { name: "1024t", WebGPU: 0.11, CPU: 5.4 },
      { name: "2048t", WebGPU: 0.14, CPU: 11.2 },
      { name: "4096t", WebGPU: 0.18, CPU: 22.9 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>Inference Latency Profile</span>
          <span className="text-[#a78bfa] font-bold">0.14ms Real-time WebGPU</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="WebGPU" name="WebGPU Pipeline" unit="ms" stroke={chartColor} strokeWidth={2.5} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="CPU" name="Standard CPU Thread" unit="ms" stroke="#71717a" strokeWidth={1} strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  // --- 2. BLOCKCHAIN DIVISION ---
  if (title.includes("stabilizer") || title.includes("currency")) {
    const data = [
      { name: "Ep 1", peg: 1.0002, virt: 100 },
      { name: "Ep 2", peg: 0.9997, virt: 125 },
      { name: "Ep 3", peg: 0.9999, virt: 110 },
      { name: "Ep 4", peg: 1.0001, virt: 115 },
      { name: "Ep 5", peg: 1.0000, virt: 95 },
      { name: "Ep 6", peg: 0.9998, virt: 140 },
      { name: "Ep 7", peg: 0.9999, virt: 120 },
      { name: "Ep 8", peg: 1.0001, virt: 105 },
      { name: "Ep 9", peg: 1.0002, virt: 115 },
      { name: "Ep 10", peg: 0.9999, virt: 100 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>ARTI/USD Peg Accuracy</span>
          <span className="text-amber-400 font-bold">99.98% Stabilized</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} domain={[0.999, 1.001]} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="peg" name="ARTI Price" unit=" USD" stroke={chartColor} fillOpacity={0.1} fill={`url(#grad-${color})`} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (title.includes("proof-of-research") || title.includes("consensus")) {
    const data = [
      { name: "Day 1", hashrate: 3.2 },
      { name: "Day 2", hashrate: 3.5 },
      { name: "Day 3", hashrate: 3.7 },
      { name: "Day 4", hashrate: 4.1 },
      { name: "Day 5", hashrate: 4.0 },
      { name: "Day 6", hashrate: 4.4 },
      { name: "Day 7", hashrate: 4.82 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>Distributed Neural Compute Capacity</span>
          <span className="text-yellow-400 font-bold">4.82 EFLOPS Peak</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="hashrate" name="Global Compute" unit=" EFLOPS" stroke={chartColor} fillOpacity={0.15} fill={`url(#grad-${color})`} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (title.includes("checkpointer") || title.includes("zero-knowledge")) {
    const data = [
      { name: "Blk 10k", overhead: 2.8 },
      { name: "Blk 20k", overhead: 2.9 },
      { name: "Blk 30k", overhead: 2.5 },
      { name: "Blk 40k", overhead: 2.6 },
      { name: "Blk 50k", overhead: 2.4 },
      { name: "Blk 60k", overhead: 2.2 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>ZK-SNARK Compression Verification</span>
          <span className="text-yellow-500 font-bold">&lt; 3ms Settlement</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="overhead" name="Verify Overhead" unit="ms" fill={chartColor} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  // --- 3. FINANCE DIVISION ---
  if (title.includes("arbitrage") || title.includes("polymath")) {
    const data = [
      { name: "Q1", yield: 21.2 },
      { name: "Q2", yield: 23.5 },
      { name: "Q3", yield: 22.8 },
      { name: "Q4", yield: 24.8 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>Yield Compound Vector</span>
          <span className="text-emerald-400 font-bold">+24.8% APY Avg</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="yield" name="Annual Percentage Yield" unit="%" stroke={chartColor} fillOpacity={0.15} fill={`url(#grad-${color})`} strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (title.includes("sentiment") || title.includes("macro-sentiment")) {
    const data = [
      { name: "Politics", confidence: 85, accuracy: 82 },
      { name: "Commodity", confidence: 89, accuracy: 88 },
      { name: "Equities", confidence: 82, accuracy: 80 },
      { name: "Crypto", confidence: 91, accuracy: 89 },
      { name: "Macro-Eco", confidence: 94, accuracy: 92 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>Sentiment Correlation mapping</span>
          <span className="text-emerald-400 font-bold">88.4% Mean Accuracy</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="confidence" name="Model Confidence" unit="%" fill={chartColor} radius={[4, 4, 0, 0]} />
              <Bar dataKey="accuracy" name="Backtest Accuracy" unit="%" fill="#a855f7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (title.includes("collateralizer") || title.includes("synthetics")) {
    const data = [
      { name: "Baseline", efficiency: 95 },
      { name: "Mild Vol", efficiency: 97 },
      { name: "High Stress", efficiency: 98.4 },
      { name: "Extreme Crash", efficiency: 99.2 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>Treasury Risk Mitigation Efficiency</span>
          <span className="text-teal-400 font-bold">99.2% Risk Isolation</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} domain={[90, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="efficiency" name="Hedging Capacity" unit="%" stroke={chartColor} strokeWidth={2.5} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  // --- 4. SOFTWARE DIVISION ---
  if (title.includes("virtos") || title.includes("microkernel")) {
    const data = [
      { name: "0 Threads", ram: 1.4 },
      { name: "16 Threads", ram: 2.1 },
      { name: "64 Threads", ram: 3.5 },
      { name: "256 Threads", ram: 4.8 },
      { name: "1024 Threads", ram: 6.2 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>VirtOS Core Memory Footprint</span>
          <span className="text-green-400 font-bold">1.4 MB Base Idle</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="ram" name="RAM Allocation" unit=" MB" stroke={chartColor} fillOpacity={0.15} fill={`url(#grad-${color})`} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (title.includes("tokendiff") || title.includes("compressor")) {
    const data = [
      { name: "V1 Dense", size: 100 },
      { name: "V2 Quantized", size: 45 },
      { name: "V3 Pruned", size: 28 },
      { name: "TokenDiff", size: 8.3 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>Incremental Parameter Synchronization</span>
          <span className="text-green-500 font-bold">12x Delta Reduction</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="size" name="Payload Footprint" unit="%" fill={chartColor} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (title.includes("algebra") || title.includes("libvirtual")) {
    const data = [
      { name: "Scalar C", ops: 10 },
      { name: "SSE3 Vector", ops: 38 },
      { name: "AVX2 Vector", ops: 72 },
      { name: "AVX512 Opt", ops: 88 },
      { name: "LibVirtual", ops: 99.8 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>ALU Vector Pipelines Ingestion</span>
          <span className="text-green-400 font-bold">99.8% Hardware Saturation</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="ops" name="Instruction Speedup" unit="%" fill={chartColor} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  // --- 5. SCIENCE DIVISION ---
  if (title.includes("predictor") || title.includes("quantum")) {
    const data = [
      { name: "Ep 10", drift: 0.15 },
      { name: "Ep 50", drift: 0.04 },
      { name: "Ep 200", drift: 0.008 },
      { name: "Ep 1000", drift: 0.0003 },
      { name: "Ep 5000", drift: 0.00001 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>Atomic Decay State Drift</span>
          <span className="text-fuchsia-400 font-bold">99.999% Convergence</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="drift" name="Eigenvalue Deviation" stroke={chartColor} strokeWidth={2.5} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (title.includes("fractals") || title.includes("filter")) {
    const data = [
      { name: "Iter 1", snr: 5 },
      { name: "Iter 2", snr: 12 },
      { name: "Iter 3", snr: 24 },
      { name: "Iter 4", snr: 35 },
      { name: "Iter 5", snr: 42 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>Signal Gain Ratio</span>
          <span className="text-fuchsia-400 font-bold">+42dB Signal-to-Noise Gain</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="snr" name="Signal Enrichment" unit="dB" stroke={chartColor} fillOpacity={0.15} fill={`url(#grad-${color})`} strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (title.includes("prosthesis") || title.includes("synapse")) {
    const data = [
      { name: "0s", latency: 0.95 },
      { name: "5s", latency: 0.62 },
      { name: "15s", latency: 0.45 },
      { name: "30s", latency: 0.31 },
      { name: "60s", latency: 0.22 }
    ];
    return (
      <div className="w-full h-full flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
          <span>Interactive Response Latency</span>
          <span className="text-fuchsia-400 font-bold">0.22ms Adaptive Feedback</span>
        </div>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
              <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="latency" name="Neural Latency" unit="ms" stroke={chartColor} strokeWidth={2.5} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  // --- FALLBACK DEFAULT CHART ---
  const defaultData = [
    { name: "Factor A", value: 40 },
    { name: "Factor B", value: 65 },
    { name: "Factor C", value: 85 },
    { name: "Factor D", value: 99 }
  ];

  return (
    <div className="w-full h-full flex flex-col gap-2">
      <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">
        <span>Metric performance index</span>
        <span className="text-indigo-400 font-bold">{project.metricValue}</span>
      </div>
      <div className="flex-1 min-h-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={defaultData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
            <XAxis dataKey="name" stroke="#52525b" fontSize={9} />
            <YAxis stroke="#52525b" fontSize={9} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="value" name={project.metricLabel} stroke={chartColor} fillOpacity={0.15} fill={`url(#grad-${color})`} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
