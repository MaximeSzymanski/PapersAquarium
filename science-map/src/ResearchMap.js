import React, { useState, useMemo } from "react";
import { ResponsiveCirclePacking } from "@nivo/circle-packing";
import fullData from "./viz_data.json";

// --- COLOR PALETTE ---
const COLORS = [
  "#ff7c43",
  "#f4e568",
  "#61cdbb",
  "#e8c1a0",
  "#f47560",
  "#97e3d5",
  "#e8a838",
  "#ff97c1",
  "#a4a8d4",
  "#badc58",
];

const getColor = (name) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash % COLORS.length);
  return COLORS[index];
};

const ResearchMap = () => {
  const [history, setHistory] = useState([fullData]);

  // --- 1. DATA PREPARATION ---
  const dataToRender = useMemo(() => {
    const currentView = history[history.length - 1];
    const isRoot = history.length === 1;

    if (!isRoot) return currentView;

    return {
      ...currentView,
      children: currentView.children.map((topic) => ({
        ...topic,
        children: undefined,
        value: topic.children
          ? topic.children.reduce((sum, p) => sum + (p.citations || 1), 0)
          : 1,
      })),
    };
  }, [history]);

  // --- 2. HELPERS ---

  // Decides if a node is visible
  const isNodeVisible = (node) => {
    // Root is background (hidden)
    if (node.depth === 0) return false;
    // Topics (Depth 1) are always visible
    if (history.length === 1 && node.depth === 1) return true;
    // Papers (Depth 1 in drilled view) are visible
    if (history.length > 1 && node.depth === 1) return true;
    return false;
  };

  // Splits text into lines to fit inside a circle
  const wrapText = (text) => {
    const words = text.split(/[\s_]+/); // Split by space or underscore
    const lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
      if (currentLine.length + words[i].length < 15) {
        currentLine += " " + words[i];
      } else {
        lines.push(currentLine);
        currentLine = words[i];
      }
    }
    lines.push(currentLine);
    return lines;
  };

  // --- 3. CUSTOM LAYER FOR TEXT ---
  // This replaces the default labels to allow multi-line wrapping
  const LabelLayer = ({ nodes }) => {
    return nodes.map((node) => {
      // Only render if visible and big enough
      if (!isNodeVisible(node) || node.radius < 20) return null;

      const lines = wrapText(node.id);

      // Dynamic font size based on bubble radius
      // Min 10px, Max 30px, scaled by radius
      const fontSize = Math.min(30, Math.max(10, node.radius / 3.5));
      const lineHeight = fontSize * 1.1;

      // Calculate vertical offset to center the block of text
      const totalHeight = lines.length * lineHeight;
      const startY = -(totalHeight / 2) + fontSize / 2; // Center visually

      return (
        <g
          key={node.id}
          transform={`translate(${node.x},${node.y})`}
          style={{ pointerEvents: "none" }} // Let clicks pass through to the circle
        >
          {lines.map((line, i) => (
            <text
              key={i}
              y={startY + i * lineHeight}
              textAnchor="middle"
              dominantBaseline="central"
              style={{
                fontSize: fontSize,
                fontWeight: "bold",
                fill: "rgba(0,0,0,0.7)", // Dark text for contrast
                fontFamily: "sans-serif",
              }}
            >
              {line}
            </text>
          ))}
        </g>
      );
    });
  };

  // --- 4. INTERACTION ---
  const handleNodeClick = (node) => {
    if (history.length === 1) {
      if (node.depth === 1) {
        const realTopicData = fullData.children.find((t) => t.name === node.id);
        if (realTopicData) setHistory([...history, realTopicData]);
      }
      return;
    }
    if (!node.children) window.open(node.data.url, "_blank");
  };

  const handleBack = () => {
    setHistory((prev) => (prev.length <= 1 ? prev : prev.slice(0, -1)));
  };

  return (
    <div
      style={{
        height: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#111",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          padding: "20px",
          borderBottom: "1px solid #333",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "#1a1a1a",
          color: "white",
          zIndex: 10,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: "1.2rem", color: "#ff7c43" }}>
            {history.length === 1
              ? "Map of Science"
              : history[history.length - 1].name}
          </h2>
          <p style={{ margin: 0, fontSize: "0.8rem", color: "#888" }}>
            {history.length === 1
              ? "Select a main topic"
              : "Select a paper to read"}
          </p>
        </div>
        {history.length > 1 && (
          <button
            onClick={handleBack}
            style={{
              padding: "8px 20px",
              background: "#333",
              color: "white",
              border: "1px solid #555",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            ← Back Up
          </button>
        )}
      </div>

      {/* CHART */}
      <div style={{ flex: 1 }}>
        <ResponsiveCirclePacking
          data={dataToRender}
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
          id="name"
          value="value"
          // Use distinct colors
          colors={(node) => {
            if (node.depth === 0) return "#1a1a1a";
            if (history.length > 1 && !node.children) return "#f4e568";
            return getColor(node.id);
          }}
          // Visuals
          borderWidth={2}
          borderColor={{ from: "color", modifiers: [["darker", 0.5]] }}
          onClick={handleNodeClick}
          motionConfig="gentle"
          // --- DISABLE DEFAULT LABELS ---
          enableLabels={false}
          // --- USE CUSTOM LAYERS ---
          // 'circles' draws the bubbles
          // LabelLayer draws our custom wrapped text
          layers={["circles", LabelLayer]}
          // Tooltip
          tooltip={(node) => (
            <div
              style={{
                padding: 12,
                color: "#fff",
                background: "#222",
                border: `2px solid ${node.color}`,
                borderRadius: 5,
                maxWidth: "300px",
                zIndex: 100,
              }}
            >
              <strong>{node.id}</strong>
              <div style={{ marginTop: 5, fontSize: "12px", color: "#aaa" }}>
                {history.length === 1
                  ? "Click to explore topic"
                  : `📄 ${node.formattedValue} Citations`}
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
};

export default ResearchMap;
