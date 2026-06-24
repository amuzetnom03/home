import { useEffect, useRef } from "react";

export default function ScienceVisualizer() {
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

    // Multi-dimensional quantum wave particle structures
    interface QuantumParticle {
      angle: number;
      speed: number;
      radius: number;
      orbit: number;
      color: string;
      size: number;
    }

    const particles: QuantumParticle[] = [];
    for (let i = 0; i < 60; i++) {
      particles.push({
        angle: Math.random() * Math.PI * 2,
        speed: 0.003 + Math.random() * 0.008,
        radius: 30 + Math.random() * 120,
        orbit: Math.random() * 4, // different rotating axes
        color: i % 3 === 0 ? "#ec4899" : i % 3 === 1 ? "#a855f7" : "#e2e8f0", // pink, purple, silver
        size: 1 + Math.random() * 2.5
      });
    }

    let time = 0;

    const draw = () => {
      time += 0.012;
      ctx.clearRect(0, 0, width, height);

      // Deep cosmic space gradient
      const cosmicGrad = ctx.createRadialGradient(
        width / 2,
        height / 2,
        20,
        width / 2,
        height / 2,
        width * 0.7
      );
      cosmicGrad.addColorStop(0, "#0a0518");
      cosmicGrad.addColorStop(1, "#020105");
      ctx.fillStyle = cosmicGrad;
      ctx.fillRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;

      // Draw quantum wave orbital lines (energy rings)
      ctx.lineWidth = 1;
      const ringCount = 5;
      for (let r = 1; r <= ringCount; r++) {
        const rSize = r * 45;
        ctx.strokeStyle = `rgba(168, 85, 247, ${0.08 - r * 0.01})`;
        ctx.beginPath();
        // Deform ring based on a trigonometric field to make it wave dynamically
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.05) {
          const waveOffset = Math.sin(a * 4 + time + r) * 6;
          const x = centerX + Math.cos(a) * (rSize + waveOffset);
          const y = centerY + Math.sin(a) * (rSize + waveOffset) * 0.6; // flattened perspective
          if (a === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Draw central holographic atomic / nucleus sphere
      const nucleusRadius = 24 + Math.sin(time * 3) * 3;
      const nucleusGrad = ctx.createRadialGradient(
        centerX - 4,
        centerY - 4,
        2,
        centerX,
        centerY,
        nucleusRadius
      );
      nucleusGrad.addColorStop(0, "#ffffff");
      nucleusGrad.addColorStop(0.3, "#e9d5ff");
      nucleusGrad.addColorStop(0.7, "#a855f7");
      nucleusGrad.addColorStop(1, "rgba(236, 72, 153, 0)");

      ctx.fillStyle = nucleusGrad;
      ctx.shadowBlur = 25;
      ctx.shadowColor = "#a855f7";
      ctx.beginPath();
      ctx.arc(centerX, centerY, nucleusRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw spinning quantum particles in multi-axis orbits
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.angle += p.speed;

        let x = centerX;
        let y = centerY;

        // Calculate positions across 3 different 3D-like tilt orientations
        if (p.orbit < 1.3) {
          // Horizontal flat orbit
          x += Math.cos(p.angle) * p.radius;
          y += Math.sin(p.angle) * p.radius * 0.35;
        } else if (p.orbit < 2.6) {
          // Left-tilted orbit
          const cosAngle = Math.cos(p.angle) * p.radius;
          const sinAngle = Math.sin(p.angle) * p.radius;
          x += cosAngle * 0.866 - sinAngle * 0.5 * 0.4;
          y += cosAngle * 0.5 + sinAngle * 0.866 * 0.4;
        } else {
          // Right-tilted orbit
          const cosAngle = Math.cos(p.angle) * p.radius;
          const sinAngle = Math.sin(p.angle) * p.radius;
          x += cosAngle * 0.866 + sinAngle * 0.5 * 0.4;
          y += -cosAngle * 0.5 + sinAngle * 0.866 * 0.4;
        }

        // Particle core
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);

        // Subtly glow larger particles
        if (p.size > 2) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = p.color;
        }
        ctx.fill();
        ctx.shadowBlur = 0;

        // Draw sub-connections between adjacent particles (quantum entanglement streams)
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          if (p.orbit === p2.orbit && Math.abs(p.angle - p2.angle) < 0.4) {
            let x2 = centerX;
            let y2 = centerY;
            if (p2.orbit < 1.3) {
              x2 += Math.cos(p2.angle) * p2.radius;
              y2 += Math.sin(p2.angle) * p2.radius * 0.35;
            } else if (p2.orbit < 2.6) {
              const cosAngle2 = Math.cos(p2.angle) * p2.radius;
              const sinAngle2 = Math.sin(p2.angle) * p2.radius;
              x2 += cosAngle2 * 0.866 - sinAngle2 * 0.5 * 0.4;
              y2 += cosAngle2 * 0.5 + sinAngle2 * 0.866 * 0.4;
            } else {
              const cosAngle2 = Math.cos(p2.angle) * p2.radius;
              const sinAngle2 = Math.sin(p2.angle) * p2.radius;
              x2 += cosAngle2 * 0.866 + sinAngle2 * 0.5 * 0.4;
              y2 += -cosAngle2 * 0.5 + sinAngle2 * 0.866 * 0.4;
            }

            ctx.strokeStyle = `rgba(236, 72, 153, ${0.15 - Math.abs(p.angle - p2.angle) * 0.3})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
        }
      }

      // Draw mathematical formula text in the stardust corners
      ctx.fillStyle = "rgba(233, 213, 255, 0.15)";
      ctx.font = "8px monospace";
      ctx.fillText("ψ(x, t) = A * e^(i(kx - ωt))", 30, 30);
      ctx.fillText("iℏ ∂/∂t |Ψ⟩ = Ĥ |Ψ⟩", 30, 45);
      ctx.fillText("S = -Tr(ρ ln ρ)", width - 150, 30);
      ctx.fillText("H = -Σ J_ij S_i S_j", width - 150, 45);

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden rounded-xl bg-[#03010b]">
      <canvas ref={canvasRef} className="block w-full h-full" id="science-quantum-canvas" />
    </div>
  );
}
