import React, { useState, useEffect, useRef } from 'react';
import { Stage, Layer, Rect, Text, Group, Line, Circle } from 'react-konva';
import { NodeData, CAMPAIGN_TYPES } from '../../../types';
import { NODE_TEMPLATES } from './Sidebar';
import { Settings, Share2, Plus, Database, Zap, Cpu, Workflow } from 'lucide-react';

interface FlowCanvasProps {
  nodes: NodeData[];
  onAddCampaign: (parentId: string, type: string) => void;
  onAddNode: (parentId: string, template: any) => void;
  onNodeMove: (id: string, x: number, y: number) => void;
}

export const FlowCanvas: React.FC<FlowCanvasProps> = ({ nodes, onAddCampaign, onAddNode, onNodeMove }) => {
  const [dimensions, setDimensions] = useState({ width: window.innerWidth - 288, height: window.innerHeight });
  const [showMenu, setShowMenu] = useState<{ parentId: string; x: number; y: number; type: 'campaign' | 'node' } | null>(null);
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<any>(null);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleCenterView = () => {
    if (stageRef.current) {
      stageRef.current.to({
        x: dimensions.width / 2 - 600, // Center around Thorne's initial X
        y: 50,
        duration: 0.5
      });
      setStagePos({ x: dimensions.width / 2 - 600, y: 50 });
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const templateData = e.dataTransfer.getData('application/react-node-template');
    if (!templateData || !stageRef.current) return;

    const template = JSON.parse(templateData);
    
    const stage = stageRef.current;
    stage.setPointersPositions(e);
    const pos = stage.getPointerPosition();
    
    // Transform stage position to world position
    const worldPos = {
      x: (pos.x - stage.x()) / stage.scaleX(),
      y: (pos.y - stage.y()) / stage.scaleY()
    };
    
    // Find if we dropped on a node
    const droppedOnNode = nodes.find(node => {
      const dx = worldPos.x - node.x;
      const dy = worldPos.y - node.y;
      return dx >= 0 && dx <= 240 && dy >= 0 && dy <= 80;
    });

    if (droppedOnNode) {
      onAddNode(droppedOnNode.id, template);
    }
  };

  const renderNode = (node: NodeData) => {
    const template = NODE_TEMPLATES.find(t => t.label === node.label) || 
                     (node.id === 'thorne' ? { color: '#6366F1' } : { color: '#94A3B8' });
    
    const isThorne = node.id === 'thorne';

    return (
      <Group
        key={node.id}
        x={node.x}
        y={node.y}
        draggable={!isThorne}
        onDragEnd={(e) => onNodeMove(node.id, e.target.x(), e.target.y())}
      >
        {/* Node Body */}
        <Rect
          width={240}
          height={80}
          fill="white"
          stroke="rgba(0,0,0,0.05)"
          strokeWidth={1}
          cornerRadius={16}
          shadowColor="rgba(31,38,135,0.1)"
          shadowBlur={20}
          shadowOffset={{ x: 0, y: 8 }}
          shadowOpacity={0.2}
        />
        
        {/* Accent Line */}
        <Rect
          width={6}
          height={80}
          fill={template.color || '#6366F1'}
          cornerRadius={[16, 0, 0, 16]}
        />

        {/* Icon Area */}
        <Rect
          x={16}
          y={16}
          width={48}
          height={48}
          fill="#F8FAFC"
          cornerRadius={12}
        />
        
        {/* Text Content */}
        <Text
          text={node.label}
          x={76}
          y={22}
          fill="#0F172A"
          fontSize={14}
          fontFamily="Space Grotesk"
          fontStyle="bold"
        />
        <Text
          text={node.description}
          x={76}
          y={42}
          fill="#64748B"
          fontSize={11}
          fontFamily="Inter"
          width={140}
        />

        {/* Plus Button for Children */}
        <Group
          x={120}
          y={80}
          onClick={() => setShowMenu({ 
            parentId: node.id, 
            x: node.x + 120, 
            y: node.y + 100,
            type: isThorne ? 'campaign' : 'node'
          })}
        >
          <Line
            points={[0, 0, 0, 30]}
            stroke="#CBD5E1"
            strokeWidth={2}
          />
          <Circle
            y={45}
            radius={15}
            fill="white"
            stroke="#CBD5E1"
            strokeWidth={1}
            shadowColor="rgba(0,0,0,0.1)"
            shadowBlur={10}
          />
          <Text
            text="+"
            x={-5}
            y={38}
            fill="#64748B"
            fontSize={20}
            fontFamily="Inter"
          />
        </Group>
      </Group>
    );
  };

  return (
    <div 
      ref={containerRef} 
      className="flex-1 h-full relative overflow-hidden canvas-grid bg-brand-bg"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <Stage 
        ref={stageRef}
        width={dimensions.width} 
        height={dimensions.height} 
        draggable 
        onDragEnd={(e) => setStagePos({ x: e.target.x(), y: e.target.y() })}
      >
        <Layer>
          {/* Render Connections */}
          {nodes.map(node => {
            if (!node.parentId) return null;
            const parent = nodes.find(n => n.id === node.parentId);
            if (!parent) return null;

            const midX = (parent.x + 120 + node.x + 120) / 2;
            const midY = (parent.y + 110 + node.y - 30) / 2;

            return (
              <Group key={`conn-${node.id}`}>
                <Line
                  points={[parent.x + 120, parent.y + 80, parent.x + 120, parent.y + 110, node.x + 120, node.y - 30, node.x + 120, node.y]}
                  stroke="#CBD5E1"
                  strokeWidth={2}
                  tension={0.5}
                />
                {node.branchLabel && (
                  <Group x={midX} y={midY}>
                    <Rect
                      x={-40}
                      y={-10}
                      width={80}
                      height={20}
                      fill="white"
                      cornerRadius={10}
                      stroke="#E2E8F0"
                      strokeWidth={1}
                    />
                    <Text
                      text={node.branchLabel}
                      x={-35}
                      y={-5}
                      width={70}
                      align="center"
                      fill="#64748B"
                      fontSize={10}
                      fontFamily="Inter"
                      fontStyle="bold"
                    />
                  </Group>
                )}
              </Group>
            );
          })}

          {nodes.map(renderNode)}
        </Layer>
      </Stage>

      {/* Context Menu */}
      {showMenu && (
        <div 
          className="absolute z-50 glass-panel p-2 rounded-2xl shadow-2xl min-w-[240px] max-h-[400px] overflow-y-auto"
          style={{ left: showMenu.x, top: showMenu.y }}
        >
          <div className="p-2 border-b border-brand-border mb-2">
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              {showMenu.type === 'campaign' ? 'Select Campaign Type' : 'Add Neural Node'}
            </p>
          </div>
          
          <div className="space-y-1">
            {showMenu.type === 'campaign' ? (
              CAMPAIGN_TYPES.map(type => (
                <button
                  key={type}
                  onClick={() => {
                    onAddCampaign(showMenu.parentId, type);
                    setShowMenu(null);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 text-sm font-medium text-slate-700 transition-colors flex items-center gap-2"
                >
                  <div className="w-2 h-2 rounded-full bg-brand-accent" />
                  {type}
                </button>
              ))
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-[9px] font-mono uppercase text-slate-400 px-2 mb-1">Signals</p>
                  {NODE_TEMPLATES.filter(t => t.type === 'trigger').map(t => (
                    <button
                      key={t.label}
                      onClick={() => { onAddNode(showMenu.parentId, t); setShowMenu(null); }}
                      className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-slate-100 text-xs font-medium text-slate-600 flex items-center gap-2"
                    >
                      <t.icon className="w-3.5 h-3.5" style={{ color: t.color }} />
                      {t.label}
                    </button>
                  ))}
                </div>
                <div>
                  <p className="text-[9px] font-mono uppercase text-slate-400 px-2 mb-1">Skills</p>
                  {NODE_TEMPLATES.filter(t => t.type !== 'trigger' && t.type !== 'knowledge').map(t => (
                    <button
                      key={t.label}
                      onClick={() => { onAddNode(showMenu.parentId, t); setShowMenu(null); }}
                      className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-slate-100 text-xs font-medium text-slate-600 flex items-center gap-2"
                    >
                      <t.icon className="w-3.5 h-3.5" style={{ color: t.color }} />
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <button 
            onClick={() => setShowMenu(null)}
            className="w-full mt-2 p-2 text-[10px] text-slate-400 hover:text-slate-600 uppercase font-mono border-t border-brand-border"
          >
            Cancel
          </button>
        </div>
      )}
      
      {/* HUD Overlay */}
      <div className="absolute top-6 left-6 flex items-center gap-4 pointer-events-none">
        <div className="glass-panel px-4 py-2 rounded-full flex items-center gap-3 pointer-events-auto">
          <div className="flex items-center gap-2 border-r border-brand-border pr-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Neural Workspace</span>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-mono uppercase tracking-wider text-slate-400">
            <button className="hover:text-slate-900 transition-colors">Simulation</button>
            <button className="text-slate-900">Live View</button>
            <button 
              onClick={handleCenterView}
              className="hover:text-slate-900 transition-colors pointer-events-auto"
            >
              Center View
            </button>
          </div>
        </div>
      </div>

      <div className="absolute top-6 right-6 flex items-center gap-3 pointer-events-none">
        <div className="glass-panel px-4 py-2 rounded-xl flex items-center gap-4 pointer-events-auto">
          <span className="text-[10px] font-mono text-slate-400">
            X: {Math.round(stagePos.x)} Y: {Math.round(stagePos.y)}
          </span>
        </div>
        <button className="glass-panel p-2 rounded-xl pointer-events-auto hover:bg-slate-100 transition-colors">
          <Settings className="w-5 h-5 text-slate-400" />
        </button>
        <button className="bg-slate-900 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 pointer-events-auto hover:bg-slate-800 transition-colors shadow-xl">
          <Share2 className="w-4 h-4" />
          Deploy to Bot
        </button>
      </div>
    </div>
  );
};
