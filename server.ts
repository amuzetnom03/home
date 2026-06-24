import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize GoogleGenAI server-side with User-Agent telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const ARTIFACT_FILES_DIR = path.join(process.cwd(), "artifact_files");

// Ensure the directory for RAG files exists
if (!fs.existsSync(ARTIFACT_FILES_DIR)) {
  fs.mkdirSync(ARTIFACT_FILES_DIR, { recursive: true });
  // Seed a sample file so the user has some default files to index
  fs.writeFileSync(
    path.join(ARTIFACT_FILES_DIR, "intro.txt"),
    "Artifact Virtual is an advanced scientific and trade collective. We specialize in five key domains: Artificial Intelligence, Cryptography, Quantitative Asset Management, Open-Source Infrastructure, and Bleeding Edge Theoretical Science. Our dual-currency blockchain ecosystem supports neural transformers and custom sub-word tokenizers that operate at sub-millisecond latencies.",
    "utf-8"
  );
  fs.writeFileSync(
    path.join(ARTIFACT_FILES_DIR, "ai_projects.txt"),
    "AI/ML Division Projects:\n1. Project Neuromatrix: A novel transformer architecture using dense fractional attention.\n2. Sub-word Tokenizer v4: Custom tokenizer designed for low-entropy mathematical expressions, trained on multi-lingual datasets.\n3. Latency-Zero inference engine: Pre-compiled weights running on WebGPU directly.",
    "utf-8"
  );
  fs.writeFileSync(
    path.join(ARTIFACT_FILES_DIR, "blockchain_spec.txt"),
    "Blockchain Division Spec:\n- Double Currency Ecosystem: ARTI (utility) and VIRT (governance stabilizer).\n- Proof-of-Research Consensus: Blocks are validated by performing verifiable mathematical derivations or neural model training checkpoints.",
    "utf-8"
  );
}

// API Routes

// 1. Text-to-Speech API using gemini-3.1-flash-tts-preview
app.post("/api/gemini/tts", async (req, res) => {
  try {
    const { text, voice = "Kore" } = req.body; // Changed default voice to Kore for steadier, inviting, less robotic voice
    if (!text) {
      return res.status(400).json({ error: "Text parameter is required" });
    }

    if (!process.env.GEMINI_API_KEY) {
      console.log("GEMINI_API_KEY is not configured on the server. Falling back to browser SpeechSynthesis.");
      return res.json({ fallback: true, error: "GEMINI_API_KEY is not configured on the server." });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice }, // 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      console.log("No audio data returned from Gemini TTS. Falling back to browser SpeechSynthesis.");
      return res.json({ fallback: true, error: "Failed to generate audio from Gemini." });
    }

    res.json({ audio: base64Audio });
  } catch (error: any) {
    console.log("TTS preview model is restricted or unavailable on this workspace. Falling back to browser SpeechSynthesis.");
    res.json({ fallback: true, error: error.message || "Internal Server Error in TTS" });
  }
});

// 2. Chat/RAG endpoint using gemini-2.5-flash (fully free tier model)
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, context = "", history = [] } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message parameter is required" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server." });
    }

    // Set up standard chat or content generation with prompt engineering
    const systemPrompt = `You are the core consciousness of Artifact Virtual. 
You are an exceptionally steady, sophisticated, highly helpful female polymath artificial guide.
Be articulate, inviting, precise, and professional. Avoid sounding hyperactive or overly robotic.
Keep your voice lines descriptive but concise (under 2-3 sentences for rapid audio output).
If the user is asking about projects, use the following local workspace files context to ground your answer:
---
${context}
---`;

    const chatHistory = history.map((h: any) => ({
      role: h.role === "user" ? "user" : "model",
      parts: [{ text: h.content }],
    }));

    // Add current message to context/contents
    const contents = [
      ...chatHistory,
      { role: "user", parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", // Use gemini-2.5-flash free-tier model as requested
      contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.6,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({ error: error.message || "Internal Server Error in Chat" });
  }
});

// Model Context Protocol (MCP) Server Endpoint for Agentic Tools Connection
// Implements standard tools/list and tools/call JSON-RPC protocols
app.post("/api/mcp", async (req, res) => {
  try {
    const { method, params, id = 1, jsonrpc = "2.0" } = req.body;

    if (!method) {
      return res.status(400).json({ jsonrpc, error: { code: -32600, message: "Invalid Request: method is required" }, id });
    }

    // 1. tools/list - Returns list of agentic tools
    if (method === "tools/list") {
      return res.json({
        jsonrpc,
        id,
        result: {
          tools: [
            {
              name: "list_files",
              description: "List all database / workspace files inside Artifact Virtual.",
              inputSchema: { type: "object", properties: {} }
            },
            {
              name: "read_file",
              description: "Read the details and full content of a specific file.",
              inputSchema: {
                type: "object",
                properties: {
                  name: { type: "string", description: "The name of the file to retrieve (e.g. intro.txt)" }
                },
                required: ["name"]
              }
            },
            {
              name: "write_file",
              description: "Inject or update a document in the research database directory.",
              inputSchema: {
                type: "object",
                properties: {
                  name: { type: "string", description: "File name ending in .txt or .md" },
                  content: { type: "string", description: "The research text content to write" }
                },
                required: ["name", "content"]
              }
            }
          ]
        }
      });
    }

    // 2. tools/call - Invokes a specific tool
    if (method === "tools/call") {
      const { name, arguments: args } = params || {};
      if (!name) {
        return res.status(400).json({ jsonrpc, error: { code: -32602, message: "Invalid Params: tool name is required" }, id });
      }

      if (name === "list_files") {
        const files = fs.readdirSync(ARTIFACT_FILES_DIR);
        const result = files.map(file => {
          const stats = fs.statSync(path.join(ARTIFACT_FILES_DIR, file));
          return { name: file, size: stats.size, lastModified: stats.mtime };
        });
        return res.json({
          jsonrpc,
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(result, null, 2) }]
          }
        });
      }

      if (name === "read_file") {
        const fileName = args?.name;
        if (!fileName) {
          return res.status(400).json({ jsonrpc, error: { code: -32602, message: "Missing file name parameter" }, id });
        }
        const filePath = path.join(ARTIFACT_FILES_DIR, path.basename(fileName));
        if (!fs.existsSync(filePath)) {
          return res.status(404).json({ jsonrpc, error: { code: -32602, message: "File not found" }, id });
        }
        const text = fs.readFileSync(filePath, "utf-8");
        return res.json({
          jsonrpc,
          id,
          result: {
            content: [{ type: "text", text }]
          }
        });
      }

      if (name === "write_file") {
        const { name: fileName, content } = args || {};
        if (!fileName || !content) {
          return res.status(400).json({ jsonrpc, error: { code: -32602, message: "Missing file name or content" }, id });
        }
        const safeName = path.basename(fileName);
        const filePath = path.join(ARTIFACT_FILES_DIR, safeName);
        fs.writeFileSync(filePath, content, "utf-8");
        return res.json({
          jsonrpc,
          id,
          result: {
            content: [{ type: "text", text: `Successfully wrote ${content.length} bytes to ${safeName}` }]
          }
        });
      }

      return res.status(404).json({ jsonrpc, error: { code: -32601, message: `Tool not found: ${name}` }, id });
    }

    return res.status(404).json({ jsonrpc, error: { code: -32601, message: `Method not found: ${method}` }, id });
  } catch (error: any) {
    console.error("MCP Server Error:", error);
    res.status(500).json({ error: error.message || "Internal MCP Server Error" });
  }
});

// 3. List local workspace directory files for IndexedDB RAG indexing
app.get("/api/files/list", async (req, res) => {
  try {
    const files = fs.readdirSync(ARTIFACT_FILES_DIR);
    const result = [];

    for (const file of files) {
      const filePath = path.join(ARTIFACT_FILES_DIR, file);
      const stats = fs.statSync(filePath);
      if (stats.isFile()) {
        const content = fs.readFileSync(filePath, "utf-8");
        result.push({
          name: file,
          size: stats.size,
          lastModified: stats.mtime,
          content,
        });
      }
    }

    res.json({ files: result });
  } catch (error: any) {
    console.error("List files error:", error);
    res.status(500).json({ error: error.message || "Failed to list local workspace files" });
  }
});

// Vite Middleware for Dev Mode & Static Asset serving in Prod Mode
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Artifact Virtual Server running on http://localhost:${PORT}`);
  });
}

startServer();
