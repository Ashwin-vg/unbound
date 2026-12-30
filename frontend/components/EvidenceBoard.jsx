"use client";

import { useCallback, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Save,
  Plus,
  Loader2,
  Maximize2,
  Minimize2,
  LayoutGrid,
  Trash2,
  Edit3,
} from "lucide-react";

function styleNode(node) {
  const label = String(node.data?.label || "");
  if (label.startsWith("Suspect:")) {
    return {
      ...node,
      style: {
        background: "#1a1315",
        color: "#f8fafc",
        border: "1px solid #991b1b",
        borderRadius: "8px",
        padding: "8px 12px",
        fontSize: "12px",
        fontWeight: 600,
        ...node.style,
      },
    };
  }
  if (label.startsWith("Evidence:")) {
    return {
      ...node,
      style: {
        background: "#13161c",
        color: "#e2e8f0",
        border: "1px solid #334155",
        borderRadius: "8px",
        padding: "8px 12px",
        fontSize: "12px",
        ...node.style,
      },
    };
  }
  return {
    ...node,
    style: {
      background: "#1c1810",
      color: "#fef3c7",
      border: "1px dashed #d97706",
      borderRadius: "8px",
      padding: "8px 12px",
      fontSize: "12px",
      fontWeight: 500,
      ...node.style,
    },
  };
}

export default function EvidenceBoard({ initialNodes, initialEdges, onSave }) {
  const [nodes, setNodes, onNodesChange] = useNodesState(
    (initialNodes || []).map(styleNode)
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges || []);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState(null);
  const [editingLabel, setEditingLabel] = useState("");

  const handleNodesChange = useCallback(
    (changes) => {
      onNodesChange(changes);
      if (
        Array.isArray(changes) &&
        changes.some((c) => c.type === "position" && c.dragging === false)
      ) {
        setDirty(true);
      }
    },
    [onNodesChange]
  );

  const handleEdgesChange = useCallback(
    (changes) => {
      onEdgesChange(changes);
      setDirty(true);
    },
    [onEdgesChange]
  );

  const onConnect = useCallback(
    (params) => {
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            label: "linked to",
            animated: true,
            style: { stroke: "#d97706", strokeWidth: 2 },
            labelStyle: { fill: "#fcd34d", fontSize: 10, fontWeight: 600 },
            labelBgStyle: { fill: "#121317", fillOpacity: 0.9 },
          },
          eds
        )
      );
      setDirty(true);
    },
    [setEdges]
  );

  const handleAddNoteNode = () => {
    const id = `note-${Date.now()}`;
    const newNode = styleNode({
      id,
      position: { x: 640, y: 80 + (nodes.filter((n) => n.id.startsWith("note-")).length * 90) },
      data: { label: "Hypothesis: New Lead" },
    });
    setNodes((nds) => [...nds, newNode]);
    setSelectedNodeId(id);
    setEditingLabel("Hypothesis: New Lead");
    setDirty(true);
  };

  const handleAutoArrange = () => {
    let sIdx = 0;
    let eIdx = 0;
    let hIdx = 0;
    setNodes((nds) =>
      nds.map((n) => {
        const label = String(n.data?.label || "");
        if (label.startsWith("Suspect:")) {
          return { ...n, position: { x: 40, y: 40 + sIdx++ * 110 } };
        }
        if (label.startsWith("Evidence:")) {
          return { ...n, position: { x: 340, y: 40 + eIdx++ * 100 } };
        }
        return { ...n, position: { x: 660, y: 40 + hIdx++ * 100 } };
      })
    );
    setDirty(true);
  };

  const handleRenameSelected = () => {
    if (!selectedNodeId || !editingLabel.trim()) return;
    setNodes((nds) =>
      nds.map((n) =>
        n.id === selectedNodeId
          ? styleNode({ ...n, data: { ...n.data, label: editingLabel.trim() } })
          : n
      )
    );
    setDirty(true);
  };

  const handleDeleteSelected = () => {
    if (selectedEdgeId) {
      setEdges((eds) => eds.filter((e) => e.id !== selectedEdgeId));
      setSelectedEdgeId(null);
      setDirty(true);
      return;
    }
    if (selectedNodeId && selectedNodeId.startsWith("note-")) {
      setNodes((nds) => nds.filter((n) => n.id !== selectedNodeId));
      setEdges((eds) =>
        eds.filter(
          (e) => e.source !== selectedNodeId && e.target !== selectedNodeId
        )
      );
      setSelectedNodeId(null);
      setEditingLabel("");
      setDirty(true);
    }
  };

  const handleSaveBoard = async () => {
    setSaving(true);
    setSavedMsg("");
    try {
      await onSave(nodes, edges);
      setDirty(false);
      setSavedMsg("Board saved to database");
      setTimeout(() => setSavedMsg(""), 2500);
    } finally {
      setSaving(false);
    }
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  const canDelete =
    Boolean(selectedEdgeId) ||
    Boolean(selectedNodeId && selectedNodeId.startsWith("note-"));

  return (
    <div
      className={
        fullscreen
          ? "fixed inset-0 z-50 bg-[#0a0a0c] p-4 flex flex-col gap-3"
          : "space-y-3"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <p className="text-xs text-neutral-400">
            Drag nodes, connect handles, and map relationships.
          </p>
          {dirty && (
            <span className="text-[11px] px-2 py-0.5 rounded bg-amber-950/60 text-amber-400 border border-amber-800/50">
              Unsaved changes
            </span>
          )}
          {savedMsg && (
            <span className="text-[11px] text-emerald-400">{savedMsg}</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAddNoteNode}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1a1c22] hover:bg-[#23262f] border border-[#2c2f3a] text-xs text-neutral-200 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Hypothesis Node
          </button>
          <button
            type="button"
            onClick={handleAutoArrange}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1a1c22] hover:bg-[#23262f] border border-[#2c2f3a] text-xs text-neutral-200 cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Auto-Arrange
          </button>
          {canDelete && (
            <button
              type="button"
              onClick={handleDeleteSelected}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-red-950/50 hover:bg-red-900/60 border border-red-900/60 text-xs text-red-300 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Selected
            </button>
          )}
          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#1a1c22] hover:bg-[#23262f] border border-[#2c2f3a] text-xs text-neutral-200 cursor-pointer"
            aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {fullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={handleSaveBoard}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-amber-600 hover:bg-amber-500 text-black text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            Save Board
          </button>
        </div>
      </div>

      {/* Inline Hypothesis Label Editor */}
      {selectedNode && selectedNode.id.startsWith("note-") && (
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#121317] border border-[#24262e]">
          <Edit3 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <input
            type="text"
            value={editingLabel}
            onChange={(e) => setEditingLabel(e.target.value)}
            placeholder="Edit hypothesis label..."
            className="flex-1 bg-[#0a0a0c] border border-[#262832] rounded px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-500/60"
          />
          <button
            type="button"
            onClick={handleRenameSelected}
            className="px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-black text-xs font-semibold cursor-pointer"
          >
            Update Label
          </button>
        </div>
      )}

      <div
        className={`${
          fullscreen ? "flex-1" : "h-[520px]"
        } w-full rounded-xl border border-[#24262e] bg-[#0d0e11] overflow-hidden`}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={handleEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_, node) => {
            setSelectedNodeId(node.id);
            setSelectedEdgeId(null);
            setEditingLabel(String(node.data?.label || ""));
          }}
          onEdgeClick={(_, edge) => {
            setSelectedEdgeId(edge.id);
            setSelectedNodeId(null);
          }}
          onPaneClick={() => {
            setSelectedNodeId(null);
            setSelectedEdgeId(null);
          }}
          fitView
          className="dark"
        >
          <Background color="#24262e" gap={20} />
          <Controls />
          <MiniMap
            nodeColor="#d97706"
            maskColor="rgba(10, 10, 12, 0.75)"
            style={{ background: "#121317", border: "1px solid #24262e" }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}
