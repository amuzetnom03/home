import { useEffect, useState, useRef } from "react";

interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export default function FinanceVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tickerPrice, setTickerPrice] = useState(14850.5);
  const [tickerChange, setTickerChange] = useState(1.42);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 500);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener("resize", handleResize);

    // Generate initial synthetic candles
    const candles: Candle[] = [];
    let curPrice = 14800;
    for (let i = 0; i < 40; i++) {
      const change = (Math.random() - 0.48) * 60;
      const open = curPrice;
      const close = curPrice + change;
      const high = Math.max(open, close) + Math.random() * 20;
      const low = Math.min(open, close) - Math.random() * 20;
      const volume = Math.floor(500 + Math.random() * 1500);
      candles.push({
        time: `${12 + Math.floor(i / 10)}:${(i % 10) * 6}`,
        open,
        high,
        low,
        close,
        volume,
      });
      curPrice = close;
    }

    let frame = 0;

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      // Deep charcoal financial screen background
      ctx.fillStyle = "#0c0d12";
      ctx.fillRect(0, 0, width, height);

      // Draw Grid lines
      ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
      ctx.lineWidth = 1;
      const gridYCount = 6;
      for (let i = 1; i < gridYCount; i++) {
        const y = (height / gridYCount) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      const gridXCount = 8;
      for (let i = 1; i < gridXCount; i++) {
        const x = (width / gridXCount) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Simulate real-time ticking
      if (frame % 45 === 0) {
        const tickMove = (Math.random() - 0.47) * 15;
        const lastCandle = candles[candles.length - 1];
        lastCandle.close += tickMove;
        if (lastCandle.close > lastCandle.high) lastCandle.high = lastCandle.close;
        if (lastCandle.close < lastCandle.low) lastCandle.low = lastCandle.close;

        setTickerPrice(prev => {
          const next = prev + tickMove;
          const pct = ((next - 14600) / 14600) * 100;
          setTickerChange(pct);
          return next;
        });

        // Add a new candle occasionally and drop old one
        if (frame % 180 === 0) {
          candles.shift();
          const open = lastCandle.close;
          const close = open + (Math.random() - 0.49) * 35;
          candles.push({
            time: "14:30",
            open,
            high: Math.max(open, close) + Math.random() * 10,
            low: Math.min(open, close) - Math.random() * 10,
            close,
            volume: Math.floor(400 + Math.random() * 1200),
          });
        }
      }

      // Render Candlesticks
      const candleWidth = width / (candles.length * 1.5);
      const gap = candleWidth * 0.5;

      // Find min and max close for fitting onto the canvas
      let minPrice = Infinity;
      let maxPrice = -Infinity;
      candles.forEach(c => {
        if (c.low < minPrice) minPrice = c.low;
        if (c.high > maxPrice) maxPrice = c.high;
      });

      // Add padding to min/max
      minPrice -= 30;
      maxPrice += 30;

      const priceRange = maxPrice - minPrice;

      const getScreenY = (price: number) => {
        return height - 60 - ((price - minPrice) / priceRange) * (height - 120);
      };

      for (let i = 0; i < candles.length; i++) {
        const candle = candles[i];
        const isUp = candle.close >= candle.open;
        const x = i * (candleWidth + gap) + 40;

        const openY = getScreenY(candle.open);
        const closeY = getScreenY(candle.close);
        const highY = getScreenY(candle.high);
        const lowY = getScreenY(candle.low);

        const candleColor = isUp ? "#10b981" : "#ef4444"; // Jade green or red
        ctx.strokeStyle = candleColor;
        ctx.fillStyle = candleColor;

        // Draw shadow glow for up candles
        if (isUp) {
          ctx.shadowBlur = 4;
          ctx.shadowColor = "rgba(16, 185, 129, 0.4)";
        }

        // Draw Wick
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + candleWidth / 2, highY);
        ctx.lineTo(x + candleWidth / 2, lowY);
        ctx.stroke();

        // Draw Body
        ctx.fillRect(x, Math.min(openY, closeY), candleWidth, Math.max(2, Math.abs(openY - closeY)));
        ctx.shadowBlur = 0;

        // Draw Volume bar
        const volHeight = (candle.volume / 3000) * 50;
        ctx.fillStyle = isUp ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)";
        ctx.fillRect(x, height - 30 - volHeight, candleWidth, volHeight);
      }

      // Draw real-time order matching queue on right
      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.font = "9px monospace";
      ctx.fillText("ARTI V2/USD INTER-AGGREGATOR", 20, 25);

      // Moving ticker line on current price
      const currentY = getScreenY(tickerPrice);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.beginPath();
      ctx.moveTo(0, currentY);
      ctx.lineTo(width, currentY);
      ctx.stroke();
      ctx.setLineDash([]); // Reset

      ctx.fillStyle = "#111827";
      ctx.fillRect(width - 95, currentY - 8, 90, 16);
      ctx.strokeStyle = "#10b981";
      ctx.strokeRect(width - 95, currentY - 8, 90, 16);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px monospace";
      ctx.fillText(`$${tickerPrice.toFixed(2)}`, width - 90, currentY + 4);

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
    };
  }, [tickerPrice]);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden rounded-xl bg-[#0c0d12]">
      <canvas ref={canvasRef} className="block w-full h-full" id="trading-candle-canvas" />

      {/* Floating Price overlay for technical analysis vibe */}
      <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md border border-white/10 px-4 py-2 rounded-lg font-mono text-right z-10">
        <div className="text-[10px] text-gray-400 uppercase tracking-widest">Live Quant Feeds</div>
        <div className="text-xl font-bold text-white tracking-tight">
          ${tickerPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div className={`text-xs font-medium ${tickerChange >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
          {tickerChange >= 0 ? "+" : ""}
          {tickerChange.toFixed(3)}%
        </div>
      </div>

      {/* Mini Orderbook */}
      <div className="absolute bottom-10 left-4 bg-black/40 backdrop-blur-sm border border-white/5 p-3 rounded-lg font-mono text-xs text-gray-400 max-w-[170px] pointer-events-none select-none">
        <div className="text-gray-500 font-bold mb-1 border-b border-white/10 pb-1 text-[9px] uppercase tracking-wider">Dual Currency Arb</div>
        <div className="flex justify-between text-emerald-400">
          <span>14,845.20</span>
          <span>1.24 BTC</span>
        </div>
        <div className="flex justify-between text-emerald-500/80">
          <span>14,841.00</span>
          <span>0.88 BTC</span>
        </div>
        <div className="flex justify-between text-rose-400 mt-1">
          <span>14,852.10</span>
          <span>2.40 BTC</span>
        </div>
        <div className="flex justify-between text-rose-500/80">
          <span>14,855.90</span>
          <span>1.05 BTC</span>
        </div>
      </div>
    </div>
  );
}
