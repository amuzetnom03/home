import { useEffect, useRef } from "react";

export default function AIVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    // Neural Network nodes and synapses
    interface Node {
      x: number;
      y: number;
      baseY: number;
      layer: number;
      radius: number;
      pulse: number;
      pulseSpeed: number;
    }

    interface Particle {
      startX: number;
      startY: number;
      endX: number;
      endY: number;
      progress: number;
      speed: number;
      color: string;
    }

    const layers = [3, 5, 5, 4, 2];
    const nodes: Node[] = [];
    const particles: Particle[] = [];

    // Create Nodes
    const layerCount = layers.length;
    for (let l = 0; l < layerCount; l++) {
      const nodeCount = layers[l];
      const layerX = (width / (layerCount + 1)) * (l + 1);
      for (let n = 0; n < nodeCount; n++) {
        const layerY = (height / (nodeCount + 1)) * (n + 1);
        nodes.push({
          x: layerX,
          y: layerY,
          baseY: layerY,
          layer: l,
          radius: 5 + Math.random() * 4,
          pulse: Math.random() * Math.PI,
          pulseSpeed: 0.02 + Math.random() * 0.03,
        });
      }
    }

    let mouse = { x: 0, y: 0, active: false };
    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("mouseleave", () => (mouse.active = false));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Gradient background
      const bgGrad = ctx.createRadialGradient(
        width / 2,
        height / 2,
        10,
        width / 2,
        height / 2,
        width
      );
      bgGrad.addColorStop(0, "#08031d");
      bgGrad.addColorStop(1, "#020108");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Draw Connection Lines (Synapses)
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const n1 = nodes[i];

        // Animate node slightly based on sine wave
        n1.pulse += n1.pulseSpeed;
        n1.y = n1.baseY + Math.sin(n1.pulse) * 12;

        // Interactive node offset by mouse
        if (mouse.active) {
          const dx = mouse.x - n1.x;
          const dy = mouse.y - n1.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            const force = (120 - dist) / 120;
            n1.x += (dx / dist) * force * -1.5;
            n1.y += (dy / dist) * force * -1.5;
          } else {
            // Restore x
            const targetX = (width / (layerCount + 1)) * (n1.layer + 1);
            n1.x += (targetX - n1.x) * 0.05;
          }
        } else {
          const targetX = (width / (layerCount + 1)) * (n1.layer + 1);
          n1.x += (targetX - n1.x) * 0.05;
        }

        // Draw synapses to next layer
        for (let j = 0; j < nodes.length; j++) {
          const n2 = nodes[j];
          if (n2.layer === n1.layer + 1) {
            const opacity = 0.12 + Math.sin(n1.pulse + n2.pulse) * 0.06;
            ctx.strokeStyle = `rgba(139, 92, 246, ${opacity})`;
            ctx.beginPath();
            ctx.moveTo(n1.x, n1.y);
            ctx.lineTo(n2.x, n2.y);
            ctx.stroke();

            // Randomly spawn active signal particles along synapse
            if (Math.random() < 0.0015) {
              particles.push({
                startX: n1.x,
                startY: n1.y,
                endX: n2.x,
                endY: n2.y,
                progress: 0,
                speed: 0.008 + Math.random() * 0.01,
                color: Math.random() > 0.5 ? "#a78bfa" : "#22d3ee",
              });
            }
          }
        }
      }

      // Draw Particles running along lines
      for (let k = particles.length - 1; k >= 0; k--) {
        const p = particles[k];
        // Re-fetch start/end because nodes move
        const startNode = nodes.find(n => Math.abs(n.x - p.startX) < 30 && Math.abs(n.y - p.startY) < 30);
        const endNode = nodes.find(n => Math.abs(n.x - p.endX) < 30 && Math.abs(n.y - p.endY) < 30);
        
        let curX = p.startX + (p.endX - p.startX) * p.progress;
        let curY = p.startY + (p.endY - p.startY) * p.progress;
        if (startNode && endNode) {
          curX = startNode.x + (endNode.x - startNode.x) * p.progress;
          curY = startNode.y + (endNode.y - startNode.y) * p.progress;
        }

        p.progress += p.speed;

        if (p.progress >= 1) {
          particles.splice(k, 1);
        } else {
          // Draw particle glow
          ctx.beginPath();
          ctx.arc(curX, curY, 3, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
          ctx.fill();
          ctx.shadowBlur = 0; // reset
        }
      }

      // Draw Nodes
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);

        // Core color changes based on layer
        const colors = [
          "rgba(139, 92, 246, 0.8)", // Input
          "rgba(167, 139, 250, 0.8)", // Hidden 1
          "rgba(45, 212, 191, 0.8)", // Hidden 2
          "rgba(34, 211, 238, 0.8)", // Hidden 3
          "rgba(244, 63, 94, 0.8)", // Output
        ];
        const color = colors[node.layer] || "rgba(139, 92, 246, 0.8)";
        ctx.fillStyle = color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = color;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Outer halo ring
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.15 + Math.sin(node.pulse) * 0.08})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + 5 + Math.sin(node.pulse) * 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden rounded-xl">
      <canvas ref={canvasRef} className="block w-full h-full" id="ai-neural-canvas" />
    </div>
  );
}
