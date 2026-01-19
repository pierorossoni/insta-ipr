
import React, { useState, useCallback, useRef } from 'react';
import { WebhookStatus, LogEntry } from '../types';
import { WebhookButton } from '../components/WebhookButton';
import { StatusCard } from '../components/StatusCard';
import { ActivityLog } from '../components/ActivityLog';
import { GoogleGenAI } from "@google/genai";

const WEBHOOK_URL = 'https://n8n.iprrossoni.com/webhook-test/instagramgemini3';

const WebhookView: React.FC = () => {
  const [status, setStatus] = useState<WebhookStatus>(WebhookStatus.IDLE);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [media, setMedia] = useState<{ data: string; type: string; name: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addLog = useCallback((status: WebhookStatus, message: string) => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      status,
      message,
    };
    setLogs(prev => [newLog, ...prev].slice(0, 10));
  }, []);

  const resetAll = () => {
    setCaption('');
    setImageUrl('');
    setMedia(null);
    setStatus(WebhookStatus.IDLE);
    setLogs([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
    addLog(WebhookStatus.IDLE, "Tutti i dati sono stati cancellati.");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setMedia({
        data: event.target?.result as string,
        type: file.type,
        name: file.name
      });
      addLog(WebhookStatus.IDLE, `Immagine caricata: ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const generateAiDescription = async () => {
    if (!media && !imageUrl) {
      addLog(WebhookStatus.ERROR, "Carica un file o inserisci un URL prima di generare.");
      return;
    }

    setIsGeneratingAi(true);
    addLog(WebhookStatus.LOADING, "L'AI sta creando l'offerta commerciale...");

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      let parts: any[] = [];

      if (media) {
        parts.push({
          inlineData: {
            data: media.data.split(',')[1],
            mimeType: media.type
          }
        });
      }

      parts.push({
        text: `Gere UMA ÚNICA OPÇÃO de descrição comercial em PORTUGUÊS para esta imagem. 
        Siga exatamente este estilo:
        - Título impactante (ex: Oferta Imperdível: [Produto]!)
        - Texto persuasivo curto.
        - Preço Especial: [Valor placeholder]
        - Marca/Destaque: [Detalhe]
        - CTA final.
        ADICIONE MUITOS EMOJIS relevantes para tornar o texto visualmente muito chamativo e profissional.`
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts }
      });

      const generatedText = response.text || "";
      setCaption(generatedText.trim());
      addLog(WebhookStatus.SUCCESS, "Copy commerciale generato con successo!");
    } catch (error: any) {
      addLog(WebhookStatus.ERROR, `Errore AI: ${error.message}`);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const triggerWebhook = async () => {
    setStatus(WebhookStatus.LOADING);
    addLog(WebhookStatus.LOADING, "Invio al webhook n8n...");

    try {
      const bodyPayload = {
        timestamp: new Date().toISOString(),
        caption: caption || "",
        imageUrl: imageUrl || "",
        fileData: media ? media.data.split(',')[1] : null,
        fileMime: media ? media.type : null,
        fileName: media ? media.name : null
      };

      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });

      if (response.ok) {
        setStatus(WebhookStatus.SUCCESS);
        addLog(WebhookStatus.SUCCESS, "Webhook attivato correttamente.");
        setTimeout(() => setStatus(WebhookStatus.IDLE), 3000);
      } else {
        throw new Error(`Server Error: ${response.status}`);
      }
    } catch (error: any) {
      setStatus(WebhookStatus.ERROR);
      addLog(WebhookStatus.ERROR, `Errore: ${error.message}`);
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row items-center justify-between mb-10 gap-4">
        <div className="text-center md:text-left">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500 mb-1">
            Webhook Controller
          </h1>
          <p className="text-slate-400 font-medium">Automação Direta n8n</p>
        </div>
        <button 
          onClick={resetAll}
          className="group flex items-center gap-2 px-5 py-2.5 bg-slate-900/50 hover:bg-red-500/10 text-slate-400 hover:text-red-400 border border-slate-800 hover:border-red-500/50 rounded-xl text-xs font-black transition-all shadow-xl active:scale-95"
        >
          <svg className="w-4 h-4 group-hover:rotate-12 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          PULISCI TUTTO
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        <div className="space-y-6">
          <StatusCard status={status} />
          <div className="glass p-6 md:p-8 rounded-2xl shadow-2xl space-y-6 border-white/5">
            <div className="space-y-5">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-3 italic">1. Carica File (Preview)</label>
                <div 
                  onClick={() => fileInputRef.current?.click()} 
                  className={`relative aspect-video border-2 border-dashed rounded-2xl overflow-hidden cursor-pointer transition-all flex items-center justify-center group ${media ? 'border-indigo-500 bg-indigo-500/5' : 'border-slate-800 bg-black/40 hover:border-slate-600'}`}
                >
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                  
                  {media ? (
                    <div className="relative w-full h-full">
                      <img src={media.data} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                        <span className="text-white text-[10px] font-black tracking-widest bg-indigo-600 px-4 py-2 rounded-lg uppercase">Troca Imagem</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center p-6">
                      <svg className="w-10 h-10 text-slate-700 group-hover:text-indigo-500 transition-colors mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Selecione uma Mídia</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-3 italic">2. URL Immagine Esterna</label>
                <input 
                  type="url" 
                  value={imageUrl} 
                  onChange={(e) => setImageUrl(e.target.value)} 
                  placeholder="https://..." 
                  className="w-full bg-black/60 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 focus:border-indigo-500/50 outline-none transition-all placeholder:text-slate-800" 
                />
                
                <button 
                  onClick={generateAiDescription}
                  disabled={isGeneratingAi || (!media && !imageUrl)}
                  className="mt-4 w-full py-4 px-4 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all disabled:opacity-20 disabled:cursor-not-allowed shadow-xl active:scale-95"
                >
                  {isGeneratingAi ? (
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                  )}
                  {isGeneratingAi ? "Criando..." : "Gerar Copy Único"}
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-3 italic">3. Testo / Prompt (Opzione Singola)</label>
                <textarea 
                  value={caption} 
                  onChange={(e) => setCaption(e.target.value)} 
                  placeholder="O copy aparecerá aqui com emojis..." 
                  className="w-full bg-black/60 border border-slate-800 rounded-xl p-4 text-sm h-48 focus:border-indigo-500/50 outline-none transition-all resize-none text-slate-300 font-medium leading-relaxed" 
                />
              </div>
            </div>
            <WebhookButton onClick={triggerWebhook} status={status} />
          </div>
        </div>
        <div className="h-full"><ActivityLog logs={logs} /></div>
      </div>
    </div>
  );
};

export default WebhookView;
