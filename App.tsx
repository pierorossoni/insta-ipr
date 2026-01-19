
import React, { useState } from 'react';
import WebhookView from './views/WebhookView';
import ImageLabView from './views/ImageLabView';

type View = 'webhook' | 'imagelab';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('webhook');

  return (
    <div className="min-h-screen">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 glass border-b border-white/5 px-6 py-4 flex justify-center gap-8 mb-8">
        <button 
          onClick={() => setCurrentView('webhook')}
          className={`flex items-center gap-2 text-sm font-semibold transition-all ${currentView === 'webhook' ? 'text-blue-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
          </svg>
          Webhook Controller
        </button>
        <button 
          onClick={() => setCurrentView('imagelab')}
          className={`flex items-center gap-2 text-sm font-semibold transition-all ${currentView === 'imagelab' ? 'text-purple-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
          AI Image Lab
        </button>
      </nav>

      <main className="max-w-6xl mx-auto px-4 pb-12">
        {currentView === 'webhook' ? <WebhookView /> : <ImageLabView />}
      </main>

      <footer className="py-8 text-center text-slate-600 text-sm border-t border-white/5">
        <p>&copy; 2024 IPRROSSONI Automation Services • Powered by Gemini & n8n</p>
      </footer>
    </div>
  );
};

export default App;
