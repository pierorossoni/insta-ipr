
import React from 'react';
import { WebhookStatus } from '../types';

interface StatusCardProps {
  status: WebhookStatus;
}

export const StatusCard: React.FC<StatusCardProps> = ({ status }) => {
  const getStatusConfig = () => {
    switch (status) {
      case WebhookStatus.LOADING:
        return { label: 'Communicating', color: 'text-blue-400', bg: 'bg-blue-400/10' };
      case WebhookStatus.SUCCESS:
        return { label: 'Workflow Triggered', color: 'text-green-400', bg: 'bg-green-400/10' };
      case WebhookStatus.ERROR:
        return { label: 'Operation Failed', color: 'text-red-400', bg: 'bg-red-400/10' };
      default:
        return { label: 'System Idle', color: 'text-slate-400', bg: 'bg-slate-400/10' };
    }
  };

  const config = getStatusConfig();

  return (
    <div className={`glass p-4 rounded-xl flex items-center justify-between border-l-4 ${status === WebhookStatus.SUCCESS ? 'border-l-green-500' : status === WebhookStatus.ERROR ? 'border-l-red-500' : 'border-l-blue-500'}`}>
      <span className="text-sm font-medium text-slate-300">Status</span>
      <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${config.bg} ${config.color}`}>
        {config.label}
      </div>
    </div>
  );
};
