import React, { useState, useRef, useCallback, useEffect } from 'react';
import './App.css';

const TOOLS = {
  SELECT: 'select',
  KEEPOUT: 'keepout',
  WAYPOINT: 'waypoint',
  DOCKING: 'docking',
};

const TOOL_LABELS = {
  [TOOLS.SELECT]: { name: 'Select', icon: '🖱', color: '#6b7280' },
  [TOOLS.KEEPOUT]: { name: 'Keep-Out Zone', icon: '🚫', color: '#ef4444' },
  [TOOLS.WAYPOINT]: { name: 'Waypoint', icon: '📍', color: '#3b82f6' },
  [TOOLS.DOCKING]: { name: 'Docking Station', icon: '🔋', color: '#22c55e' },
};

function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

export default function App() {
  const [floorPlan, setFloorPlan] = useState(null);
  const [floorPlanImg, setFloorPlanImg] = useState(null);
  const [activeTool, setActiveTool] = useState(TOOLS.SELECT);
  const [annotations, setAnnotations] = useState([]);
  const [drawing, setDrawing] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const [imgTransform, setImgTransform] = useState({ x: 0, y: 0, scale: 1 });
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Load image when floor plan changes
  useEffect(() => {
    if (!floorPlan) return;
    const img = new Image();
    img.onload = () => {
      setFloorPlanImg(img);
      // Fit image to canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const scaleX = canvas.width / img.width;
        const scaleY = canvas.height / img.height;
        const scale = Math.min(scaleX, scaleY) * 0.9;
        setImgTransform({
          x: (canvas.width - img.width * scale) / 2,
          y: (canvas.height - img.height * scale) / 2,
          scale,
        });
      }
    };
    img.src = floorPlan;
  }, [floorPlan]);

  // Resize canvas
  useEffect(() => {
    const handleResize = () => {
      const container = document.getElementById('canvas-container');
      if (container) {
        setCanvasSize({
          width: container.clientWidth,
          height: container.clientHeight,
        });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Draw everything
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grid background
    ctx.fillStyle = '#1a1d27';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#2a2d37';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw floor plan image
    if (floorPlanImg) {
      ctx.save();
      ctx.translate(imgTransform.x, imgTransform.y);
      ctx.scale(imgTransform.scale, imgTransform.scale);
      ctx.drawImage(floorPlanImg, 0, 0);
      ctx.restore();
    }

    // Draw annotations
    annotations.forEach((ann) => {
      const isSelected = ann.id === selectedId;
      if (ann.type === TOOLS.KEEPOUT) {
        ctx.fillStyle = isSelected ? 'rgba(239,68,68,0.4)' : 'rgba(239,68,68,0.25)';
        ctx.strokeStyle = isSelected ? '#ef4444' : 'rgba(239,68,68,0.7)';
        ctx.lineWidth = isSelected ? 3 : 2;
        ctx.setLineDash([6, 4]);
        ctx.fillRect(ann.x, ann.y, ann.width, ann.height);
        ctx.strokeRect(ann.x, ann.y, ann.width, ann.height);
        ctx.setLineDash([]);
        // Label
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText('KEEP-OUT', ann.x + 5, ann.y + 15);
        if (ann.label) {
          ctx.font = '10px Inter, sans-serif';
          ctx.fillText(ann.label, ann.x + 5, ann.y + 28);
        }
      } else if (ann.type === TOOLS.WAYPOINT) {
        ctx.beginPath();
        ctx.arc(ann.x, ann.y, isSelected ? 10 : 8, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? 'rgba(59,130,246,0.6)' : 'rgba(59,130,246,0.4)';
        ctx.fill();
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = isSelected ? 3 : 2;
        ctx.stroke();
        // Inner dot
        ctx.beginPath();
        ctx.arc(ann.x, ann.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#3b82f6';
        ctx.fill();
        // Label
        ctx.fillStyle = '#3b82f6';
        ctx.font = 'bold 10px Inter, sans-serif';
        ctx.fillText(ann.label || `WP-${ann.order}`, ann.x + 14, ann.y + 4);
      } else if (ann.type === TOOLS.DOCKING) {
        const size = isSelected ? 14 : 12;
        ctx.save();
        ctx.translate(ann.x, ann.y);
        // Square with rounded feel
        ctx.fillStyle = isSelected ? 'rgba(34,197,94,0.5)' : 'rgba(34,197,94,0.3)';
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = isSelected ? 3 : 2;
        ctx.fillRect(-size, -size, size * 2, size * 2);
        ctx.strokeRect(-size, -size, size * 2, size * 2);
        // Lightning bolt icon
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚡', 0, 5);
        ctx.textAlign = 'left';
        // Label
        ctx.font = 'bold 10px Inter, sans-serif';
        ctx.fillText(ann.label || 'DOCK', 18, 4);
        ctx.restore();
      }
    });

    // Draw in-progress keep-out zone
    if (drawing) {
      ctx.fillStyle = 'rgba(239,68,68,0.2)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.fillRect(drawing.x, drawing.y, drawing.width, drawing.height);
      ctx.strokeRect(drawing.x, drawing.y, drawing.width, drawing.height);
      ctx.setLineDash([]);
    }

    // Draw waypoint connections
    const waypoints = annotations
      .filter((a) => a.type === TOOLS.WAYPOINT)
      .sort((a, b) => a.order - b.order);
    if (waypoints.length > 1) {
      ctx.strokeStyle = 'rgba(59,130,246,0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(waypoints[0].x, waypoints[0].y);
      for (let i = 1; i < waypoints.length; i++) {
        ctx.lineTo(waypoints[i].x, waypoints[i].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [floorPlanImg, imgTransform, annotations, drawing, selectedId]);

  useEffect(() => {
    draw();
  }, [draw]);

  // Handle file upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setFloorPlan(ev.target.result);
      setAnnotations([]);
    };
    reader.readAsDataURL(file);
  };

  // Upload to backend
  const uploadToBackend = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('http://localhost:8000/api/upload', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        console.log('Uploaded:', data);
      }
    } catch (err) {
      console.log('Backend not available, using local preview');
    }
  };

  const handleFileInputChange = (e) => {
    handleFileUpload(e);
    if (e.target.files[0]) {
      uploadToBackend(e.target.files[0]);
    }
  };

  // Canvas mouse handlers
  const getCanvasPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const findAnnotationAt = (x, y) => {
    // Check in reverse order (top-most first)
    for (let i = annotations.length - 1; i >= 0; i--) {
      const ann = annotations[i];
      if (ann.type === TOOLS.KEEPOUT) {
        if (x >= ann.x && x <= ann.x + ann.width && y >= ann.y && y <= ann.y + ann.height) {
          return ann;
        }
      } else if (ann.type === TOOLS.WAYPOINT) {
        const dist = Math.sqrt((x - ann.x) ** 2 + (y - ann.y) ** 2);
        if (dist <= 12) return ann;
      } else if (ann.type === TOOLS.DOCKING) {
        if (Math.abs(x - ann.x) <= 14 && Math.abs(y - ann.y) <= 14) return ann;
      }
    }
    return null;
  };

  const handleMouseDown = (e) => {
    const pos = getCanvasPos(e);

    if (activeTool === TOOLS.SELECT) {
      const ann = findAnnotationAt(pos.x, pos.y);
      if (ann) {
        setSelectedId(ann.id);
        setDragging({
          id: ann.id,
          offsetX: pos.x - (ann.type === TOOLS.KEEPOUT ? ann.x : ann.x),
          offsetY: pos.y - (ann.type === TOOLS.KEEPOUT ? ann.y : ann.y),
        });
      } else {
        setSelectedId(null);
      }
    } else if (activeTool === TOOLS.KEEPOUT) {
      setDrawing({ x: pos.x, y: pos.y, width: 0, height: 0 });
    } else if (activeTool === TOOLS.WAYPOINT) {
      const wpCount = annotations.filter((a) => a.type === TOOLS.WAYPOINT).length;
      setAnnotations((prev) => [
        ...prev,
        {
          id: generateId(),
          type: TOOLS.WAYPOINT,
          x: pos.x,
          y: pos.y,
          order: wpCount + 1,
          label: `WP-${wpCount + 1}`,
        },
      ]);
    } else if (activeTool === TOOLS.DOCKING) {
      const dockCount = annotations.filter((a) => a.type === TOOLS.DOCKING).length;
      setAnnotations((prev) => [
        ...prev,
        {
          id: generateId(),
          type: TOOLS.DOCKING,
          x: pos.x,
          y: pos.y,
          label: `DOCK-${dockCount + 1}`,
        },
      ]);
    }
  };

  const handleMouseMove = (e) => {
    const pos = getCanvasPos(e);

    if (drawing && activeTool === TOOLS.KEEPOUT) {
      setDrawing((prev) => ({
        ...prev,
        width: pos.x - prev.x,
        height: pos.y - prev.y,
      }));
    }

    if (dragging) {
      setAnnotations((prev) =>
        prev.map((ann) => {
          if (ann.id !== dragging.id) return ann;
          if (ann.type === TOOLS.KEEPOUT) {
            return { ...ann, x: pos.x - dragging.offsetX, y: pos.y - dragging.offsetY };
          }
          return { ...ann, x: pos.x - dragging.offsetX, y: pos.y - dragging.offsetY };
        })
      );
    }
  };

  const handleMouseUp = () => {
    if (drawing && activeTool === TOOLS.KEEPOUT) {
      // Normalize negative dimensions
      let { x, y, width, height } = drawing;
      if (width < 0) { x += width; width = -width; }
      if (height < 0) { y += height; height = -height; }
      if (width > 10 && height > 10) {
        const koCount = annotations.filter((a) => a.type === TOOLS.KEEPOUT).length;
        setAnnotations((prev) => [
          ...prev,
          {
            id: generateId(),
            type: TOOLS.KEEPOUT,
            x, y, width, height,
            label: `Zone-${koCount + 1}`,
          },
        ]);
      }
      setDrawing(null);
    }
    setDragging(null);
  };

  // Delete selected annotation
  const handleDelete = () => {
    if (selectedId) {
      setAnnotations((prev) => prev.filter((a) => a.id !== selectedId));
      setSelectedId(null);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        handleDelete();
      } else if (e.key === 'Escape') {
        setActiveTool(TOOLS.SELECT);
        setSelectedId(null);
        setDrawing(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  // Export to JSON
  const exportJSON = () => {
    const exportData = {
      project: 'Zero Train Robotics - Deployment Config',
      timestamp: new Date().toISOString(),
      canvas: { width: canvasSize.width, height: canvasSize.height },
      imageTransform: imgTransform,
      annotations: annotations.map((ann) => {
        if (ann.type === TOOLS.KEEPOUT) {
          return {
            type: 'keep_out_zone',
            id: ann.id,
            label: ann.label,
            bounds: { x: ann.x, y: ann.y, width: ann.width, height: ann.height },
          };
        } else if (ann.type === TOOLS.WAYPOINT) {
          return {
            type: 'waypoint',
            id: ann.id,
            label: ann.label,
            position: { x: ann.x, y: ann.y },
            order: ann.order,
          };
        } else if (ann.type === TOOLS.DOCKING) {
          return {
            type: 'docking_station',
            id: ann.id,
            label: ann.label,
            position: { x: ann.x, y: ann.y },
          };
        }
        return ann;
      }),
      waypoint_path: annotations
        .filter((a) => a.type === TOOLS.WAYPOINT)
        .sort((a, b) => a.order - b.order)
        .map((a) => ({ x: a.x, y: a.y, label: a.label })),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deployment-config-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const annotationCounts = {
    keepout: annotations.filter((a) => a.type === TOOLS.KEEPOUT).length,
    waypoint: annotations.filter((a) => a.type === TOOLS.WAYPOINT).length,
    docking: annotations.filter((a) => a.type === TOOLS.DOCKING).length,
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">Zero Train Robotics</span>
          </div>
          <span className="header-divider">|</span>
          <span className="header-subtitle">Infrastructure Manager Portal</span>
        </div>
        <div className="header-right">
          <button className="btn btn-export" onClick={exportJSON} disabled={annotations.length === 0}>
            Export Config JSON
          </button>
        </div>
      </header>

      <div className="main-layout">
        {/* Left Sidebar - Tools */}
        <aside className="sidebar">
          <div className="sidebar-section">
            <h3 className="sidebar-title">UPLOAD</h3>
            <button className="btn btn-upload" onClick={() => fileInputRef.current?.click()}>
              {floorPlan ? 'Replace Floor Plan' : 'Upload Floor Plan'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInputChange}
              style={{ display: 'none' }}
            />
            {floorPlan && <div className="upload-status">Floor plan loaded</div>}
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">ANNOTATION TOOLS</h3>
            {Object.entries(TOOL_LABELS).map(([key, tool]) => (
              <button
                key={key}
                className={`tool-btn ${activeTool === key ? 'active' : ''}`}
                onClick={() => setActiveTool(key)}
                style={activeTool === key ? { borderColor: tool.color } : {}}
              >
                <span className="tool-icon">{tool.icon}</span>
                <span className="tool-name">{tool.name}</span>
                {key === TOOLS.KEEPOUT && <span className="tool-hint">Click & drag</span>}
                {key === TOOLS.WAYPOINT && <span className="tool-hint">Click to place</span>}
                {key === TOOLS.DOCKING && <span className="tool-hint">Click to place</span>}
              </button>
            ))}
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">ANNOTATIONS</h3>
            <div className="annotation-counts">
              <div className="count-item">
                <span className="count-dot" style={{ background: '#ef4444' }}></span>
                Keep-Out Zones: {annotationCounts.keepout}
              </div>
              <div className="count-item">
                <span className="count-dot" style={{ background: '#3b82f6' }}></span>
                Waypoints: {annotationCounts.waypoint}
              </div>
              <div className="count-item">
                <span className="count-dot" style={{ background: '#22c55e' }}></span>
                Docking Stations: {annotationCounts.docking}
              </div>
            </div>
          </div>

          {selectedId && (
            <div className="sidebar-section">
              <h3 className="sidebar-title">SELECTED</h3>
              <button className="btn btn-delete" onClick={handleDelete}>
                Delete Selected
              </button>
              <div className="hint">or press Delete key</div>
            </div>
          )}

          <div className="sidebar-section sidebar-help">
            <h3 className="sidebar-title">SHORTCUTS</h3>
            <div className="hint">Esc - Switch to Select</div>
            <div className="hint">Delete - Remove selected</div>
          </div>
        </aside>

        {/* Canvas Area */}
        <div id="canvas-container" className="canvas-container">
          {!floorPlan ? (
            <div className="empty-state" onClick={() => fileInputRef.current?.click()}>
              <div className="empty-icon">🏗️</div>
              <h2>Upload a Floor Plan</h2>
              <p>Drag & drop or click to upload a 2D floor plan image</p>
              <p className="empty-formats">Supports PNG, JPG, SVG, BMP</p>
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              width={canvasSize.width}
              height={canvasSize.height}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              style={{ cursor: activeTool === TOOLS.SELECT ? 'default' : 'crosshair' }}
            />
          )}
          {floorPlan && (
            <div className="canvas-toolbar">
              <span className="toolbar-info">
                Tool: <strong>{TOOL_LABELS[activeTool].name}</strong>
              </span>
              <span className="toolbar-info">
                Annotations: <strong>{annotations.length}</strong>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
