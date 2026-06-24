import React, { useEffect, useState } from "react";
import { getFiles, getLinks, saveFile, saveLink, deleteFile, deleteLink, IndexedFile, IndexedLink } from "../lib/indexedDB";
import { HardDrive, Link2, UploadCloud, RefreshCw, FileText, CheckCircle2, AlertCircle, Database, Trash2, Plus } from "lucide-react";

export default function RAGHub() {
  const [workspaceFiles, setWorkspaceFiles] = useState<IndexedFile[]>([]);
  const [indexedFiles, setIndexedFiles] = useState<IndexedFile[]>([]);
  const [indexedLinks, setIndexedLinks] = useState<IndexedLink[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  // Input States for manual links/notes
  const [newUrl, setNewUrl] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newContent, setNewContent] = useState("");
  const [activeTab, setActiveTab] = useState<"workspace" | "indexed" | "add">("workspace");

  // Fetch local workspace directory files from our express backend API
  const fetchWorkspaceFiles = async () => {
    setLoading(true);
    setStatusMessage("Scanning server workspace files...");
    try {
      const response = await fetch("/api/files/list");
      const data = await response.json();
      if (data.files) {
        setWorkspaceFiles(data.files);
        setStatusMessage(`Found ${data.files.length} workspace files on server.`);
      } else if (data.error) {
        setStatusMessage(`Error: ${data.error}`);
      }
    } catch (err: any) {
      console.error(err);
      setStatusMessage("Failed to connect to backend server directory scanner.");
    } finally {
      setLoading(false);
    }
  };

  // Sync / Load browser IndexedDB states
  const refreshIndexedDB = async () => {
    try {
      const dbFiles = await getFiles();
      const dbLinks = await getLinks();
      setIndexedFiles(dbFiles);
      setIndexedLinks(dbLinks);
    } catch (err) {
      console.error("IndexedDB load error:", err);
    }
  };

  // Auto-index a single server file into client IndexedDB
  const indexFile = async (file: IndexedFile) => {
    try {
      await saveFile({
        name: file.name,
        size: file.size,
        lastModified: file.lastModified,
        content: file.content
      });
      setStatusMessage(`Indexed "${file.name}" to browser IndexedDB successfully.`);
      await refreshIndexedDB();
    } catch (err: any) {
      setStatusMessage(`Error indexing file: ${err.message || err}`);
    }
  };

  // Auto-index all found server files
  const indexAllWorkspaceFiles = async () => {
    if (workspaceFiles.length === 0) return;
    setLoading(true);
    try {
      for (const file of workspaceFiles) {
        await saveFile({
          name: file.name,
          size: file.size,
          lastModified: file.lastModified,
          content: file.content
        });
      }
      setStatusMessage(`Indexed all ${workspaceFiles.length} files successfully!`);
      await refreshIndexedDB();
    } catch (err: any) {
      setStatusMessage(`Index error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Delete an indexed file from browser IndexedDB
  const removeIndexedFile = async (name: string) => {
    try {
      await deleteFile(name);
      setStatusMessage(`Deleted file "${name}" from IndexedDB.`);
      await refreshIndexedDB();
    } catch (err: any) {
      setStatusMessage(`Failed to delete: ${err.message}`);
    }
  };

  // Add custom web links or research notebook notes to IndexedDB
  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl || !newTitle || !newContent) {
      setStatusMessage("Please fill in Title, URL, and Content fields.");
      return;
    }
    try {
      const linkItem: IndexedLink = {
        id: `link_${Date.now()}`,
        url: newUrl,
        title: newTitle,
        description: newDesc,
        content: newContent,
        dateAdded: new Date().toISOString()
      };
      await saveLink(linkItem);
      setStatusMessage(`Saved resource "${newTitle}" to IndexedDB.`);
      setNewUrl("");
      setNewTitle("");
      setNewDesc("");
      setNewContent("");
      await refreshIndexedDB();
      setActiveTab("indexed");
    } catch (err: any) {
      setStatusMessage(`Error saving link: ${err.message}`);
    }
  };

  // Delete a saved link
  const removeIndexedLink = async (id: string) => {
    try {
      await deleteLink(id);
      setStatusMessage("Removed custom link from index.");
      await refreshIndexedDB();
    } catch (err: any) {
      setStatusMessage(`Failed to remove link: ${err.message}`);
    }
  };

  // File drag & drop directly into the browser to index it instantly
  const handleFileDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length === 0) return;

    setStatusMessage(`Reading ${files.length} dropped file(s)...`);
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      reader.onload = async (event) => {
        const textContent = event.target?.result as string;
        try {
          await saveFile({
            name: file.name,
            size: file.size,
            lastModified: new Date(file.lastModified).toISOString(),
            content: textContent || ""
          });
          setStatusMessage(`Directly drop-indexed "${file.name}" to IndexedDB.`);
          await refreshIndexedDB();
        } catch (err: any) {
          setStatusMessage(`Failed to save dropped file: ${err.message}`);
        }
      };
      reader.readAsText(file);
    }
  };

  useEffect(() => {
    fetchWorkspaceFiles();
    refreshIndexedDB();
  }, []);

  return (
    <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-5 text-slate-200 shadow-2xl flex flex-col h-full min-h-[450px]">
      
      {/* Title / Diagnostic metrics */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 mb-4 gap-2">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-indigo-400" />
          <div>
            <h3 className="font-sans font-bold text-sm tracking-tight text-white">VirtOS Local Indexing Hub</h3>
            <p className="text-[10px] font-mono text-slate-400">INDEXED COGNITIVE KNOWLEDGE STORAGE (RAG)</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="font-mono text-[10px] bg-slate-800 border border-slate-700 px-2 py-1 rounded">
            DB: <span className="text-emerald-400 font-bold">ONLINE</span>
          </div>
          <div className="font-mono text-[10px] bg-slate-800 border border-slate-700 px-2 py-1 rounded">
            TOTAL ENTIRES: <span className="text-indigo-400 font-bold">{indexedFiles.length + indexedLinks.length}</span>
          </div>
        </div>
      </div>

      {/* Tabs selectors */}
      <div className="flex border-b border-slate-800 mb-4 font-mono text-xs">
        <button
          onClick={() => setActiveTab("workspace")}
          className={`px-3 py-2 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === "workspace"
              ? "border-indigo-500 text-indigo-400 bg-indigo-500/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <HardDrive className="w-3.5 h-3.5" />
          Server Files
        </button>
        <button
          onClick={() => setActiveTab("indexed")}
          className={`px-3 py-2 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === "indexed"
              ? "border-indigo-500 text-indigo-400 bg-indigo-500/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Indexed Core ({indexedFiles.length + indexedLinks.length})
        </button>
        <button
          onClick={() => setActiveTab("add")}
          className={`px-3 py-2 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === "add"
              ? "border-indigo-500 text-indigo-400 bg-indigo-500/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          Inject Data
        </button>
      </div>

      {/* Status banner */}
      {statusMessage && (
        <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 rounded p-2 mb-4 font-mono text-[10px] text-slate-300">
          <AlertCircle className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
          <span className="truncate">{statusMessage}</span>
          <button onClick={() => setStatusMessage("")} className="ml-auto text-slate-500 hover:text-white font-bold px-1">×</button>
        </div>
      )}

      {/* Tab Panels */}
      <div className="flex-1 overflow-y-auto min-h-0 select-none">
        
        {/* TAB 1: Server Workspace Scanner */}
        {activeTab === "workspace" && (
          <div className="flex flex-col h-full gap-3 min-h-0">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-400">WORKSPACE DIRECTORY: <code className="text-slate-300">./artifact_files/</code></span>
              <div className="flex gap-1.5">
                <button
                  onClick={fetchWorkspaceFiles}
                  disabled={loading}
                  className="flex items-center gap-1 bg-slate-800 border border-slate-700 px-2.5 py-1 text-[11px] font-mono rounded hover:bg-slate-700 disabled:opacity-50 text-indigo-300 hover:text-white"
                >
                  <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
                  Scan
                </button>
                <button
                  onClick={indexAllWorkspaceFiles}
                  disabled={loading || workspaceFiles.length === 0}
                  className="flex items-center gap-1 bg-indigo-600/90 hover:bg-indigo-600 text-white px-2.5 py-1 text-[11px] font-mono rounded disabled:opacity-50"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  Index All
                </button>
              </div>
            </div>

            {/* Drag & Drop File Box */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleFileDrop}
              className="border border-dashed border-slate-700 bg-slate-950/40 hover:bg-slate-950/75 transition-all rounded-lg p-4 text-center cursor-pointer flex flex-col items-center justify-center gap-1.5 text-slate-400 hover:text-slate-200"
            >
              <UploadCloud className="w-6 h-6 text-indigo-400" />
              <div className="text-[11px] font-mono font-bold">DRAG & DROP LOCAL FILES HERE TO INDEX INSTANTLY</div>
              <div className="text-[9px] text-slate-500">Supports text, markdown, log, and spec files</div>
            </div>

            {/* Files List */}
            <div className="flex-1 overflow-y-auto border border-slate-800 rounded bg-slate-950/50 p-2 text-xs font-mono flex flex-col gap-1.5">
              {workspaceFiles.length === 0 ? (
                <div className="text-slate-500 text-center py-6">No workspace files found on server. Make sure directory ./artifact_files exists.</div>
              ) : (
                workspaceFiles.map((file) => {
                  const isAlreadyIndexed = indexedFiles.some(f => f.name === file.name);
                  return (
                    <div key={file.name} className="flex items-center justify-between bg-slate-900 border border-slate-800/60 p-2 rounded">
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-4 h-4 text-indigo-300 flex-shrink-0" />
                        <div className="truncate">
                          <div className="text-white truncate text-[11px] font-bold">{file.name}</div>
                          <div className="text-[9px] text-slate-500">{(file.size / 1024).toFixed(2)} KB • Server file</div>
                        </div>
                      </div>
                      <button
                        onClick={() => indexFile(file)}
                        className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${
                          isAlreadyIndexed
                            ? "bg-emerald-950/40 border-emerald-800 text-emerald-400 hover:bg-emerald-900/40"
                            : "bg-indigo-950/60 border-indigo-700 text-indigo-300 hover:bg-indigo-900"
                        }`}
                      >
                        {isAlreadyIndexed ? "Re-index" : "Index File"}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Indexed Core Browser State */}
        {activeTab === "indexed" && (
          <div className="flex flex-col h-full gap-3 min-h-0 font-mono text-xs">
            <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase tracking-wide">
              <span>Indexed Database Entries</span>
              <button onClick={refreshIndexedDB} className="hover:text-white text-indigo-400 flex items-center gap-1">
                <RefreshCw className="w-2.5 h-2.5" /> Reload
              </button>
            </div>

            <div className="flex-1 overflow-y-auto border border-slate-800 rounded bg-slate-950/50 p-2 flex flex-col gap-2">
              {indexedFiles.length === 0 && indexedLinks.length === 0 ? (
                <div className="text-slate-500 text-center py-8">No files or links indexed yet. Go to Workspace or Inject Data tab!</div>
              ) : (
                <>
                  {/* Indexed Files */}
                  {indexedFiles.map((file) => (
                    <div key={file.name} className="flex items-center justify-between bg-slate-900/80 border border-slate-800/80 p-2 rounded">
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <div className="truncate">
                          <div className="text-white text-[11px] font-bold truncate">{file.name}</div>
                          <div className="text-[9px] text-emerald-500/80 uppercase">{(file.size / 1024).toFixed(2)} KB • INDEXED RAG</div>
                        </div>
                      </div>
                      <button
                        onClick={() => removeIndexedFile(file.name)}
                        className="p-1 hover:bg-rose-950/50 border border-transparent hover:border-rose-900 text-slate-500 hover:text-rose-400 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  {/* Indexed Links */}
                  {indexedLinks.map((link) => (
                    <div key={link.id} className="flex items-center justify-between bg-slate-900/80 border border-slate-800/80 p-2 rounded">
                      <div className="flex items-center gap-2 truncate">
                        <Link2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
                        <div className="truncate">
                          <div className="text-white text-[11px] font-bold truncate">{link.title}</div>
                          <div className="text-[9px] text-slate-400 truncate">{link.url} • LINKED</div>
                        </div>
                      </div>
                      <button
                        onClick={() => removeIndexedLink(link.id)}
                        className="p-1 hover:bg-rose-950/50 border border-transparent hover:border-rose-900 text-slate-500 hover:text-rose-400 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Add/Inject Custom Research Data */}
        {activeTab === "add" && (
          <form onSubmit={handleAddLink} className="flex flex-col gap-3 text-xs">
            <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">
              Add links or paste reference paper snippets to augment AI context:
            </div>
            
            <div className="grid grid-cols-2 gap-3 font-mono">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">RESOURCE TITLE</label>
                <input
                  type="text"
                  placeholder="e.g., Sub-word Tokenizer Specs"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">RESOURCE URL / ID</label>
                <input
                  type="text"
                  placeholder="e.g., https://arxiv.org/abs/tokenization"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 mb-1 font-mono">DESCRIPTION</label>
              <input
                type="text"
                placeholder="e.g., fractional weights attention formulas description"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex-1 min-h-[80px]">
              <label className="block text-[10px] text-slate-400 mb-1 font-mono">DOCUMENT / CODE CONTEXT BODY</label>
              <textarea
                placeholder="Paste notebook cells, research paragraphs, or config listings to inject into RAG..."
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                rows={4}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-white focus:outline-none focus:border-indigo-500 font-mono resize-none h-[120px]"
              />
            </div>

            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 transition-colors text-white font-mono rounded py-2 text-center flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Inject Reference to IndexedDB
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
