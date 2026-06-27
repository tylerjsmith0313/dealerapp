
import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AgyntSyncNode, AgyntSyncConnection } from '../../../types';
import { 
  Zap, Database, Rocket, Activity, Brain, Target, 
  Globe, BarChart3, Users, Plus, Mail, Phone, 
  Calendar, UserPlus, UserMinus, FileText, Video, 
  Info, Mailbox, Send, Gift, MessageSquare, Clock,
  UserCheck, Link, ThumbsUp, MessageCircle, Share2,
  ChevronDown, Search, X, Trash2, Edit2, Move,
  ZoomIn, ZoomOut, Maximize2
} from 'lucide-react';

interface NeuralFlowProps {
  nodes: AgyntSyncNode[];
  connections: AgyntSyncConnection[];
  onUpdateNode?: (id: string, updates: Partial<AgyntSyncNode>) => void;
  onDeleteNode?: (id: string) => void;
  onAddNode?: (parentId: string, type: string) => void;
}

const CAMPAIGN_TYPES = [
  { id: 'cold-outreach', label: 'Cold Outreach' },
  { id: 'warm-outreach', label: 'Warm Outreach' },
  { id: 'inbound-lead', label: 'Inbound Lead' },
  { id: 'withering', label: 'Withering Conversations' },
  { id: 'signal', label: 'Signal' },
  { id: 'renewal', label: 'Renewal' },
  { id: 're-capture', label: 'Re-Capture' },
];

const NODE_TYPES_MENU = [
  {
    title: 'SIGNALS',
    items: [
      { id: 'email', label: 'Email', icon: <Mail className="w-4 h-4 text-indigo-500" /> },
      { id: 'call', label: 'Call', icon: <Phone className="w-4 h-4 text-emerald-500" /> },
      { id: 'appointment', label: 'Appointment', icon: <Calendar className="w-4 h-4 text-blue-500" /> },
      { id: 'referral', label: 'Received Referral', icon: <UserPlus className="w-4 h-4 text-orange-500" /> },
      { id: 'unsubscribe', label: 'Unsubscribe', icon: <UserMinus className="w-4 h-4 text-rose-500" /> },
    ]
  },
  {
    title: 'SKILLS',
    items: [
      { id: 'reasoning', label: 'Reasoning Engine', icon: <Brain className="w-4 h-4 text-violet-500" /> },
      { id: 'mailer', label: 'Send Mailer', icon: <Mailbox className="w-4 h-4 text-pink-500" /> },
      { id: 'letter', label: 'Send Letter', icon: <Send className="w-4 h-4 text-indigo-500" /> },
      { id: 'gift', label: 'Send Gift', icon: <Gift className="w-4 h-4 text-rose-500" /> },
      { id: 'email-skill', label: 'Send Email', icon: <Mail className="w-4 h-4 text-emerald-500" /> },
      { id: 'schedule-call', label: 'Schedule Call', icon: <Clock className="w-4 h-4 text-teal-500" /> },
    ]
  }
];

export const NeuralFlow: React.FC<NeuralFlowProps> = ({ 
  nodes, 
  connections, 
  onUpdateNode, 
  onDeleteNode,
  onAddNode 
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showCampaignMenu, setShowCampaignMenu] = useState(false);
  const [showNodeMenu, setShowNodeMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const [editingNode, setEditingNode] = useState<AgyntSyncNode | null>(null);

  // Pan and Zoom State
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only drag if clicking the canvas (not a node or button)
    if ((e.target as HTMLElement).closest('.node-element') || (e.target as HTMLElement).closest('button')) return;
    
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleZoom = (delta: number) => {
    setScale(prev => Math.min(Math.max(prev + delta, 0.2), 2));
  };

  const resetView = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  // Simple Tree Layout Logic
  // We'll calculate positions dynamically based on connections
  const layoutNodes = useMemo(() => {
    if (nodes.length === 0) return [];

    const root = nodes.find(n => n.type === 'ENGINE') || nodes[0];
    const levels: Record<string, number> = {};
    const children: Record<string, string[]> = {};
    const parents: Record<string, string> = {};
    
    connections.forEach(conn => {
      if (!children[conn.source_node_id]) children[conn.source_node_id] = [];
      children[conn.source_node_id].push(conn.target_node_id);
      parents[conn.target_node_id] = conn.source_node_id;
    });

    const assignLevels = (id: string, level: number) => {
      levels[id] = level;
      (children[id] || []).forEach(childId => assignLevels(childId, level + 1));
    };

    assignLevels(root.id, 0);

    const levelCounts: Record<number, number> = {};
    const levelIndices: Record<string, number> = {};

    // First pass: count nodes per level
    nodes.forEach(node => {
      const level = levels[node.id] || 0;
      levelCounts[level] = (levelCounts[level] || 0) + 1;
    });

    const currentLevelIndices: Record<number, number> = {};

    return nodes.map(node => {
      const level = levels[node.id] || 0;
      const index = currentLevelIndices[level] || 0;
      currentLevelIndices[level] = index + 1;

      // Calculate X and Y based on level and index within level
      // Increased spacing to avoid merging issues
      const spacingX = 400; 
      const spacingY = 250;
      
      // Center the level
      const levelWidth = (levelCounts[level] - 1) * spacingX;
      const startX = 600 - (levelWidth / 2);
      
      // Use stored position if it exists and is not 0, otherwise use calculated
      const initialX = node.position_x !== 0 ? node.position_x : startX + (index * spacingX);
      const initialY = node.position_y !== 0 ? node.position_y : 100 + (level * spacingY);

      return {
        ...node,
        displayX: initialX,
        displayY: initialY
      };
    });
  }, [nodes, connections]);

  const connectionPaths = useMemo(() => {
    return connections.map(conn => {
      const source = layoutNodes.find(n => n.id === conn.source_node_id);
      const target = layoutNodes.find(n => n.id === conn.target_node_id);
      
      if (!source || !target) return null;

      const x1 = source.displayX + 120;
      const y1 = source.displayY + 80;
      const x2 = target.displayX + 120;
      const y2 = target.displayY;

      // Curved path like the image
      const midY = y1 + (y2 - y1) / 2;
      const path = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;

      return {
        id: conn.id,
        path,
        label: conn.label,
        labelPos: { x: (x1 + x2) / 2, y: midY }
      };
    }).filter(Boolean);
  }, [layoutNodes, connections]);

  const handleNodeClick = (node: AgyntSyncNode) => {
    setSelectedNodeId(node.id);
    setEditingNode(node);
  };

  const handleSaveEdit = () => {
    if (editingNode && onUpdateNode) {
      onUpdateNode(editingNode.id, {
        label: editingNode.label,
        description: editingNode.description
      });
      setEditingNode(null);
    }
  };

  return (
    <div 
      className={`relative w-full h-full bg-[#fcfcfc] overflow-hidden cursor-${isDragging ? 'grabbing' : 'grab'}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Grid Background - Static */}
      <div className="absolute inset-0" style={{ 
        backgroundImage: 'linear-gradient(#f1f5f9 1px, transparent 1px), linear-gradient(90deg, #f1f5f9 1px, transparent 1px)', 
        backgroundSize: `${40 * scale}px ${40 * scale}px`,
        backgroundPosition: `${offset.x}px ${offset.y}px`
      }}></div>

      {/* Transformable Layer */}
      <motion.div 
        className="absolute inset-0 origin-top-left"
        animate={{ 
          x: offset.x, 
          y: offset.y,
          scale: scale
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 200, mass: 0.5 }}
      >
        {/* Connections Layer */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
          {connectionPaths.map(conn => (
            <React.Fragment key={conn!.id}>
              <motion.path
                d={conn!.path}
                stroke="#e2e8f0"
                strokeWidth="2"
                fill="none"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
              />
              {conn!.label && (
                <foreignObject
                  x={conn!.labelPos.x - 40}
                  y={conn!.labelPos.y - 12}
                  width="80"
                  height="24"
                  className="overflow-visible"
                >
                  <div className="flex justify-center items-center h-full">
                    <span className="bg-white border border-slate-100 rounded-full px-2 py-0.5 text-[8px] font-black text-slate-400 uppercase tracking-widest shadow-sm">
                      {conn!.label}
                    </span>
                  </div>
                </foreignObject>
              )}
            </React.Fragment>
          ))}
        </svg>

        {/* Nodes Layer */}
        <div className="absolute inset-0">
          {layoutNodes.map(node => (
            <React.Fragment key={node.id}>
              <motion.div
                drag
                dragMomentum={false}
                onDragEnd={(e, info) => {
                  if (onUpdateNode) {
                    onUpdateNode(node.id, {
                      position_x: node.displayX + info.offset.x,
                      position_y: node.displayY + info.offset.y
                    });
                  }
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => handleNodeClick(node)}
                style={{ 
                  position: 'absolute', 
                  left: node.displayX, 
                  top: node.displayY,
                  width: 240
                }}
                className={`node-element bg-white rounded-3xl p-6 shadow-xl border transition-all cursor-pointer group ${
                  selectedNodeId === node.id ? 'border-indigo-500 ring-4 ring-indigo-50' : 'border-slate-100 hover:border-indigo-200'
                }`}
              >
                {/* Left Border Accent */}
                <div className={`absolute left-0 top-6 bottom-6 w-1 rounded-full ${
                  node.type === 'ENGINE' ? 'bg-indigo-500' : 'bg-slate-400'
                }`}></div>

                <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 group-hover:text-indigo-500 transition-colors">
                  {node.type === 'ENGINE' ? <Brain className="w-8 h-8" /> : <Zap className="w-8 h-8" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight truncate">{node.label}</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter truncate">{node.description}</p>
                </div>
              </motion.div>

              {/* Plus Button below node */}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  const screenX = (node.displayX + 120) * scale + offset.x;
                  const screenY = (node.displayY + 100) * scale + offset.y;
                  setMenuPosition({ x: screenX, y: screenY });
                  if (node.type === 'ENGINE') setShowCampaignMenu(true);
                  else setShowNodeMenu(true);
                  setSelectedNodeId(node.id);
                }}
                className="absolute w-8 h-8 bg-white border border-slate-100 rounded-full flex items-center justify-center text-slate-300 hover:text-indigo-600 hover:border-indigo-100 shadow-sm transition-all z-10"
                style={{ 
                  left: node.displayX + 104, 
                  top: node.displayY + 64 
                }}
              >
                <Plus className="w-4 h-4" />
              </button>
            </React.Fragment>
          ))}
        </div>
      </motion.div>

      {/* Zoom Controls */}
      <div className="absolute bottom-8 right-8 flex flex-col gap-2 z-40">
        <div className="bg-white/80 backdrop-blur-md border border-slate-100 rounded-2xl p-1 shadow-xl flex flex-col gap-1">
          <button 
            onClick={() => handleZoom(0.1)}
            className="p-3 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-indigo-600 transition-all"
            title="Zoom In"
          >
            <ZoomIn className="w-5 h-5" />
          </button>
          <div className="h-px bg-slate-100 mx-2"></div>
          <button 
            onClick={() => handleZoom(-0.1)}
            className="p-3 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-indigo-600 transition-all"
            title="Zoom Out"
          >
            <ZoomOut className="w-5 h-5" />
          </button>
          <div className="h-px bg-slate-100 mx-2"></div>
          <button 
            onClick={resetView}
            className="p-3 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-indigo-600 transition-all"
            title="Reset View"
          >
            <Maximize2 className="w-5 h-5" />
          </button>
        </div>
        <div className="bg-white/80 backdrop-blur-md border border-slate-100 rounded-2xl px-4 py-2 shadow-xl">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{Math.round(scale * 100)}%</p>
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingNode && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[32px] shadow-2xl border border-slate-100 p-8 w-full max-w-md"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Edit Neural Node</h3>
                <button onClick={() => setEditingNode(null)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-300">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Label</label>
                  <input 
                    type="text"
                    value={editingNode.label}
                    onChange={(e) => setEditingNode({...editingNode, label: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Description</label>
                  <textarea 
                    value={editingNode.description}
                    onChange={(e) => setEditingNode({...editingNode, description: e.target.value})}
                    rows={3}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
                  />
                </div>
              </div>

              <div className="mt-10 flex gap-3">
                <button 
                  onClick={() => {
                    if (onDeleteNode) onDeleteNode(editingNode.id);
                    setEditingNode(null);
                  }}
                  className="flex-1 py-4 bg-rose-50 text-rose-600 rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-rose-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
                <button 
                  onClick={handleSaveEdit}
                  className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Campaign Menu Popup */}
      <AnimatePresence>
        {showCampaignMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowCampaignMenu(false)}></div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="absolute z-50 bg-white rounded-[32px] shadow-2xl border border-slate-100 p-8 w-64"
              style={{ left: menuPosition.x, top: menuPosition.y }}
            >
              <h5 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-6">Select Campaign Type</h5>
              <div className="space-y-4">
                {CAMPAIGN_TYPES.map(type => (
                  <button
                    key={type.id}
                    onClick={() => {
                      if (onAddNode && selectedNodeId) onAddNode(selectedNodeId, type.id);
                      setShowCampaignMenu(false);
                    }}
                    className="w-full flex items-center gap-3 group text-left"
                  >
                    <div className="w-2 h-2 rounded-full bg-indigo-500 group-hover:scale-125 transition-transform"></div>
                    <span className="text-[11px] font-black text-slate-600 uppercase tracking-widest group-hover:text-indigo-600 transition-colors">{type.label}</span>
                  </button>
                ))}
              </div>
              <div className="mt-8 pt-6 border-t border-slate-50 flex justify-center">
                <button onClick={() => setShowCampaignMenu(false)} className="text-[10px] font-black text-slate-300 uppercase tracking-widest hover:text-slate-500">Cancel</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Node Menu Popup */}
      <AnimatePresence>
        {showNodeMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowNodeMenu(false)}></div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="absolute z-50 bg-white rounded-[32px] shadow-2xl border border-slate-100 p-8 w-72"
              style={{ left: menuPosition.x, top: menuPosition.y }}
            >
              <h5 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-6">Add Neural Node</h5>
              <div className="space-y-8">
                {NODE_TYPES_MENU.map(section => (
                  <div key={section.title}>
                    <h6 className="text-[9px] font-black text-slate-200 uppercase tracking-widest mb-4">{section.title}</h6>
                    <div className="space-y-4">
                      {section.items.map(item => (
                        <button
                          key={item.id}
                          onClick={() => {
                            if (onAddNode && selectedNodeId) onAddNode(selectedNodeId, item.id);
                            setShowNodeMenu(false);
                          }}
                          className="w-full flex items-center gap-4 group text-left"
                        >
                          <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                            {item.icon}
                          </div>
                          <span className="text-[11px] font-black text-slate-600 uppercase tracking-widest group-hover:text-slate-900 transition-colors">{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
