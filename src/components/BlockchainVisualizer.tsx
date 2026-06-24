import { useEffect, useRef } from "react";

export default function BlockchainVisualizer() {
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

    // Cube projection coordinates
    interface Point3D {
      x: number;
      y: number;
      z: number;
    }

    interface Block {
      center: Point3D;
      size: number;
      angleX: number;
      angleY: number;
      angleZ: number;
      speedX: number;
      speedY: number;
      id: string;
      connections: number[];
      pulse: number;
    }

    const blocks: Block[] = [
      { center: { x: -160, y: -60, z: -50 }, size: 45, angleX: 0.1, angleY: 0.2, angleZ: 0, speedX: 0.004, speedY: 0.003, id: "GENESIS", connections: [1, 2], pulse: 0 },
      { center: { x: -40, y: 70, z: 20 }, size: 35, angleX: 0.4, angleY: 0.1, angleZ: 0.1, speedX: -0.003, speedY: 0.005, id: "TX-902", connections: [0, 3], pulse: Math.PI / 3 },
      { center: { x: 80, y: -90, z: -10 }, size: 40, angleX: 0.2, angleY: 0.4, angleZ: 0.2, speedX: 0.005, speedY: -0.002, id: "TX-903", connections: [0, 4], pulse: (Math.PI * 2) / 3 },
      { center: { x: 140, y: 40, z: -60 }, size: 30, angleX: 0.1, angleY: 0.5, angleZ: 0.3, speedX: -0.004, speedY: -0.004, id: "TX-904", connections: [1, 4], pulse: Math.PI },
      { center: { x: 0, y: -20, z: 100 }, size: 50, angleX: 0.3, angleY: 0.3, angleZ: 0.5, speedX: 0.002, speedY: 0.006, id: "MODEL-STAKE", connections: [2, 3], pulse: (Math.PI * 4) / 3 }
    ];

    // Project 3D coordinate onto 2D screen
    const project = (point: Point3D) => {
      const fov = 350; // Perspective parameter
      const distance = 400; // Distance from camera
      const scale = fov / (distance + point.z);
      return {
        x: width / 2 + point.x * scale,
        y: height / 2 + point.y * scale,
        scale
      };
    };

    const rotateX = (point: Point3D, angle: number): Point3D => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: point.x,
        y: point.y * cos - point.z * sin,
        z: point.y * sin + point.z * cos
      };
    };

    const rotateY = (point: Point3D, angle: number): Point3D => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: point.x * cos + point.z * sin,
        y: point.y,
        z: -point.x * sin + point.z * cos
      };
    };

    const rotateZ = (point: Point3D, angle: number): Point3D => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: point.x * cos - point.y * sin,
        y: point.x * sin + point.y * cos,
        z: point.z
      };
    };

    // Standard wireframe cube vertices relative to center
    const getVertices = (size: number): Point3D[] => {
      const r = size / 2;
      return [
        { x: -r, y: -r, z: -r },
        { x: r, y: -r, z: -r },
        { x: r, y: r, z: -r },
        { x: -r, y: r, z: -r },
        { x: -r, y: -r, z: r },
        { x: r, y: -r, z: r },
        { x: r, y: r, z: r },
        { x: -r, y: r, z: r }
      ];
    };

    const cubeEdges = [
      [0, 1], [1, 2], [2, 3], [3, 0], // Back face
      [4, 5], [5, 6], [6, 7], [7, 4], // Front face
      [0, 4], [1, 5], [2, 6], [3, 7]  // Connector edges
    ];

    let globalRotation = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Tech grid background
      ctx.strokeStyle = "rgba(245, 158, 11, 0.03)";
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      globalRotation += 0.0025;

      // Draw chain connection strings between projected block centers
      ctx.lineWidth = 2;
      for (let i = 0; i < blocks.length; i++) {
        const b1 = blocks[i];
        const rotCenter1 = rotateY(b1.center, globalRotation);
        const p1 = project(rotCenter1);

        for (const connIndex of b1.connections) {
          if (connIndex > i) {
            const b2 = blocks[connIndex];
            const rotCenter2 = rotateY(b2.center, globalRotation);
            const p2 = project(rotCenter2);

            // Neon glowing chain segment
            const lineGrad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
            lineGrad.addColorStop(0, "rgba(245, 158, 11, 0.4)");
            lineGrad.addColorStop(0.5, "rgba(251, 191, 36, 0.8)");
            lineGrad.addColorStop(1, "rgba(217, 119, 6, 0.4)");

            ctx.strokeStyle = lineGrad;
            ctx.shadowBlur = 10;
            ctx.shadowColor = "#f59e0b";
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Animate tiny hash data particles traveling along the chain
            const signalProgress = (Date.now() / 1500 + i * 0.4) % 1.0;
            const spX = p1.x + (p2.x - p1.x) * signalProgress;
            const spY = p1.y + (p2.y - p1.y) * signalProgress;

            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(spX, spY, 3, 0, Math.PI * 2);
            ctx.shadowBlur = 15;
            ctx.shadowColor = "#f59e0b";
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      }

      // Draw individual 3D cubes
      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i];
        block.angleX += block.speedX;
        block.angleY += block.speedY;
        block.pulse += 0.02;

        // Apply global and local rotations to center
        let rotatedCenter = rotateY(block.center, globalRotation);

        const localVertices = getVertices(block.size);
        const projectedVertices = localVertices.map(v => {
          // 1. Rotate locally
          let rPt = rotateX(v, block.angleX);
          rPt = rotateY(rPt, block.angleY);
          rPt = rotateZ(rPt, block.angleZ);
          // 2. Translate to rotated center
          rPt.x += rotatedCenter.x;
          rPt.y += rotatedCenter.y;
          rPt.z += rotatedCenter.z;
          // 3. Project to screen
          return project(rPt);
        });

        const center2D = project(rotatedCenter);

        // Render block interior code hash streams (ambient matrix feel)
        ctx.fillStyle = `rgba(245, 158, 11, ${0.08 + Math.sin(block.pulse) * 0.04})`;
        ctx.font = "8px monospace";
        const blockGlow = 10 + Math.sin(block.pulse) * 8;

        // Draw Block Faces and Edges
        ctx.lineWidth = 1.5;
        cubeEdges.forEach(([start, end]) => {
          const vS = projectedVertices[start];
          const vE = projectedVertices[end];
          ctx.strokeStyle = `rgba(245, 158, 11, ${0.4 + Math.sin(block.pulse) * 0.2})`;
          ctx.beginPath();
          ctx.moveTo(vS.x, vS.y);
          ctx.lineTo(vE.x, vE.y);
          ctx.stroke();
        });

        // Fill background of front face for density
        ctx.beginPath();
        ctx.moveTo(projectedVertices[4].x, projectedVertices[4].y);
        for (let idx = 5; idx <= 7; idx++) {
          ctx.lineTo(projectedVertices[idx].x, projectedVertices[idx].y);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(18, 12, 5, 0.4)";
        ctx.fill();

        // Draw Block Metadata Tag
        ctx.fillStyle = "#fbbf24";
        ctx.font = "bold 9px monospace";
        ctx.fillText(block.id, center2D.x - 22, center2D.y - block.size / 2 - 12);

        // Node core pulsing point
        ctx.beginPath();
        ctx.arc(center2D.x, center2D.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = blockGlow;
        ctx.shadowColor = "#f59e0b";
        ctx.fill();
        ctx.shadowBlur = 0;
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
    <div className="absolute inset-0 w-full h-full overflow-hidden rounded-xl bg-[#090501]">
      <canvas ref={canvasRef} className="block w-full h-full" id="blockchain-matrix-canvas" />
    </div>
  );
}
