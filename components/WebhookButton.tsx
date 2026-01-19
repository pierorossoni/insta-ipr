
import React from 'react';
import { WebhookStatus } from '../types';

interface WebhookButtonProps {
  onClick: () => void;
  status: WebhookStatus;
}

export const WebhookButton: React.FC<WebhookButtonProps> = ({ onClick, status }) => {
  const isLoading = status === WebhookStatus.LOADING;
  const isSuccess = status === WebhookStatus.SUCCESS;
  const isError = status === WebhookStatus.ERROR;

  let bgColor = 'bg-blue-600 hover:bg-blue-500';
  if (isSuccess) bgColor = 'bg-green-500';
  if (isError) bgColor = 'bg-red-500';

  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      className={`
        relative overflow-hidden group
        w-full py-5 px-10 rounded-xl font-bold text-white transition-all duration-300
        active:scale-95 disabled:opacity-80 disabled:cursor-not-allowed
        shadow-[0_0_20px_rgba(37,99,235,0.3)]
        ${bgColor}
      `}
    >
      <div className="relative z-10 flex items-center justify-center gap-3">
        {isLoading ? (
          <>
            <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>SENDING SIGNAL...</span>
          </>
        ) : isSuccess ? (
          <>
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
            </svg>
            <span>ACTIVATED</span>
          </>
        ) : isError ? (
          <>
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
            <span>RETRY FAILED</span>
          </>
        ) : (
          <>
            <svg className="h-6 w-6 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
            </svg>
            <span>ACTIVATE WEBHOOK</span>
          </>
        )}
      </div>
      
      {/* Gloss effect overlay */}
      <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </button>
  );
};
