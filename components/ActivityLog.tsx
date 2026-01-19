
import React from 'react';
import { LogEntry, WebhookStatus } from '../types';

interface ActivityLogProps {
  logs: LogEntry[];
}

export const ActivityLog: React.FC<ActivityLogProps> = ({ logs }) => {
  return (
    <div className="glass rounded-2xl h-full flex flex-col">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <h3 className="text-lg font-semibold">Activity Stream</h3>
        <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Recent 10</span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-600 opacity-50 space-y-2">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
            </svg>
            <p className="text-sm">No recent activity detected</p>
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="p-3 rounded-lg bg-black/20 border border-white/5 animate-in slide-in-from-right-4 duration-300">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-sm text-slate-200 line-clamp-2">{log.message}</p>
                  <span className="text-[10px] text-slate-500 font-mono mt-1 block">{log.timestamp}</span>
                </div>
                <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${
                  log.status === WebhookStatus.SUCCESS ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' :
                  log.status === WebhookStatus.ERROR ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' :
                  log.status === WebhookStatus.LOADING ? 'bg-blue-500 animate-pulse' : 'bg-slate-500'
                }`} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
