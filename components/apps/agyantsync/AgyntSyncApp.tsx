import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { FlowCanvas } from './FlowCanvas';
import { NodeData } from '../../../types';
import { v4 as uuidv4 } from 'uuid';
import { useApp } from '../../../App';
import { db } from '../../../lib/database';
import { SetupWizard } from './SetupWizard';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

interface AgyntSyncAppProps {
  onClose: () => void;
}

export const AgyntSyncApp: React.FC<AgyntSyncAppProps> = ({ onClose }) => {
  const { tenantId } = useApp();
  const [nodes, setNodes] = useState<NodeData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSetupCompleted, setIsSetupCompleted] = useState<boolean | null>(null);

  const fetchData = async () => {
    if (!tenantId) return;
    try {
      const { data: setupData, error: setupError } = await db.agyantsync.getSetup(tenantId);
      if (setupError) throw setupError;
      
      setIsSetupCompleted(setupData?.is_completed || false);

      setNodes([
        {
          id: 'thorne',
          label: 'Thorne',
          description: 'Large Relationship Model (LRM)',
          type: 'engine',
          x: 600,
          y: 100,
        }
      ]);
    } catch (err) {
      console.error("Failed to fetch AgyntSync data:", err);
      // Fallback for demo purposes if DB is unreachable
      setIsSetupCompleted(true); 
      setNodes([
        {
          id: 'thorne',
          label: 'Thorne',
          description: 'Large Relationship Model (LRM)',
          type: 'engine',
          x: 600,
          y: 100,
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tenantId]);

  const onAddCampaign = (parentId: string, type: string) => {
    const parent = nodes.find(n => n.id === parentId);
    if (!parent) return;

    const newNode: NodeData = {
      id: uuidv4(),
      parentId,
      label: type,
      description: 'Campaign strategy node',
      type: 'campaign',
      x: parent.x,
      y: parent.y + 150,
      color: '#6366F1'
    };

    setNodes(prev => [...prev, newNode]);
  };

  const onAddNode = (parentId: string, template: any) => {
    const parent = nodes.find(n => n.id === parentId);
    if (!parent) return;

    // If parent is Thorne, we should ideally be adding a campaign.
    // However, if dragging from sidebar, we'll allow adding the specific node.
    
    const baseId = uuidv4();
    const newNodes: NodeData[] = [];

    // Calculate position based on existing children to avoid overlap
    const childrenCount = nodes.filter(n => n.parentId === parentId).length;
    const offsetX = (childrenCount - 1) * 300; // Basic horizontal spread

    const mainNode: NodeData = {
      id: baseId,
      parentId,
      label: template.label,
      description: template.description,
      type: template.type,
      x: parent.x + offsetX,
      y: parent.y + 150,
      color: template.color
    };
    newNodes.push(mainNode);

    // Auto-branching logic
    if (template.label === 'Call') {
      const answeredId = uuidv4();
      const noAnswerId = uuidv4();
      
      newNodes.push({
        id: answeredId,
        parentId: baseId,
        label: 'Answered',
        description: 'Call was picked up',
        type: 'signal',
        x: mainNode.x - 150,
        y: mainNode.y + 150,
        branchLabel: 'Yes'
      });
      
      newNodes.push({
        id: noAnswerId,
        parentId: baseId,
        label: 'No Answer',
        description: 'Call was not picked up',
        type: 'signal',
        x: mainNode.x + 150,
        y: mainNode.y + 150,
        branchLabel: 'No'
      });

      // Further branches
      newNodes.push({
        id: uuidv4(),
        parentId: answeredId,
        label: 'Positive',
        description: 'Successful conversation',
        type: 'signal',
        x: mainNode.x - 225,
        y: mainNode.y + 300,
        branchLabel: 'Interested'
      });
      newNodes.push({
        id: uuidv4(),
        parentId: answeredId,
        label: 'Negative',
        description: 'Rejected or hostile',
        type: 'signal',
        x: mainNode.x - 75,
        y: mainNode.y + 300,
        branchLabel: 'Not Interested'
      });
      
      newNodes.push({
        id: uuidv4(),
        parentId: noAnswerId,
        label: 'Voicemail',
        description: 'Message left',
        type: 'signal',
        x: mainNode.x + 75,
        y: mainNode.y + 300,
        branchLabel: 'Left VM'
      });
      newNodes.push({
        id: uuidv4(),
        parentId: noAnswerId,
        label: 'No Message',
        description: 'Hung up',
        type: 'signal',
        x: mainNode.x + 225,
        y: mainNode.y + 300,
        branchLabel: 'No VM'
      });
    } else if (template.label === 'Email') {
      const openedId = uuidv4();
      newNodes.push({
        id: openedId,
        parentId: baseId,
        label: 'Opened',
        description: 'Email was opened',
        type: 'signal',
        x: mainNode.x - 100,
        y: mainNode.y + 150,
        branchLabel: 'Yes'
      });
      newNodes.push({
        id: uuidv4(),
        parentId: baseId,
        label: 'Not Opened',
        description: 'Email was ignored',
        type: 'signal',
        x: mainNode.x + 100,
        y: mainNode.y + 150,
        branchLabel: 'No'
      });
      newNodes.push({
        id: uuidv4(),
        parentId: openedId,
        label: 'Clicked',
        description: 'Link was clicked',
        type: 'signal',
        x: mainNode.x - 150,
        y: mainNode.y + 300,
        branchLabel: 'Link Clicked'
      });
      newNodes.push({
        id: uuidv4(),
        parentId: openedId,
        label: 'Responded',
        description: 'Recipient replied',
        type: 'signal',
        x: mainNode.x - 50,
        y: mainNode.y + 300,
        branchLabel: 'Replied'
      });
    } else if (template.label === 'Appointment') {
      const showId = uuidv4();
      newNodes.push({
        id: showId,
        parentId: baseId,
        label: 'Show',
        description: 'Prospect attended',
        type: 'signal',
        x: mainNode.x - 100,
        y: mainNode.y + 150,
        branchLabel: 'Yes'
      });
      newNodes.push({
        id: uuidv4(),
        parentId: baseId,
        label: 'No Show',
        description: 'Prospect missed meeting',
        type: 'signal',
        x: mainNode.x + 100,
        y: mainNode.y + 150,
        branchLabel: 'No'
      });
      
      // Full lifecycle
      const positiveId = uuidv4();
      const contractSentId = uuidv4();
      const contractReturnedId = uuidv4();
      
      newNodes.push({ id: positiveId, parentId: showId, label: 'Positive', description: 'Meeting went well', type: 'signal', x: mainNode.x - 100, y: mainNode.y + 300, branchLabel: 'Interested' });
      newNodes.push({ id: contractSentId, parentId: positiveId, label: 'Contract Sent', description: 'Agreement dispatched', type: 'skill', x: mainNode.x - 100, y: mainNode.y + 450 });
      newNodes.push({ id: contractReturnedId, parentId: contractSentId, label: 'Contract Returned', description: 'Agreement signed', type: 'signal', x: mainNode.x - 100, y: mainNode.y + 600 });
      newNodes.push({ id: uuidv4(), parentId: contractReturnedId, label: 'Payment Received', description: 'Deal closed', type: 'skill', x: mainNode.x - 100, y: mainNode.y + 750, branchLabel: 'Paid' });
    }

    setNodes(prev => [...prev, ...newNodes]);
  };

  const onNodeMove = (id: string, x: number, y: number) => {
    setNodes(prev => prev.map(n => n.id === id ? { ...n, x, y } : n));
  };

  if (isLoading) {
    return (
      <div className="bg-brand-bg w-full h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Calibrating Neural Layer...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
      />

      {/* Popup Content */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative flex h-full w-full max-w-[1800px] bg-brand-bg font-sans overflow-hidden rounded-[40px] shadow-2xl border border-white/20"
      >
        {!isSetupCompleted && (
          <SetupWizard onComplete={fetchData} onClose={onClose} />
        )}
        <Sidebar />
        <FlowCanvas 
          nodes={nodes} 
          onAddCampaign={onAddCampaign}
          onAddNode={onAddNode}
          onNodeMove={onNodeMove}
        />
        
        {/* Global Close Button for the Popup */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 z-[110] p-2 bg-white/80 backdrop-blur-md border border-slate-100 rounded-2xl text-slate-400 hover:text-slate-600 transition-all shadow-sm hover:scale-110 active:scale-95"
        >
          <Plus className="w-6 h-6 rotate-45" />
        </button>
      </motion.div>
    </div>
  );
};
