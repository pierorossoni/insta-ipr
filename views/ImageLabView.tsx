
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { WebhookButton } from '../components/WebhookButton';
import { WebhookStatus } from '../types';

const WEBHOOK_URL = 'https://n8nweb.iprrossoni.com/webhook/instagramgemini3';

const ImageLabView: React.FC = () => {
  const [baseImage, setBaseImage] = useState<{ data: string; mimeType: string; name: string } | null>(null);
  const [prompt, setPrompt] = useState('');
  const [aiCaption, setAiCaption] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [webhookStatus, setWebhookStatus] = useState<WebhookStatus>(WebhookStatus.IDLE);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetAll = () => {
    setBaseImage(null);
    setPrompt('');
    setAiCaption('');
    setResultImage(null);
    setError(null);
    setWebhookStatus(WebhookStatus.IDLE);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setBaseImage({
        data: (event.target?.result as string).split(',')[1],
        mimeType: file.type,
        name: file.name
      });
      setResultImage(null);
      setAiCaption('');
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const processImage = async () => {
    if (!baseImage || !prompt) return;
    setIsProcessing(true);
    setError(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Prompt ottimizzato per copywriting commerciale moderno in PORTOGHESE con emoji
      const systemPrompt = `
        Aja come um especialista em social media e design gráfico.
        1. Modifique a imagem seguindo estas especificações técnicas: ${prompt}.
        2. Gere uma legenda para Instagram/Social extremamente impactante, moderna e comercial.
        3. Use um tom envolvente, inclua emojis relevantes e call-to-actions curtas. 
        4. O texto da legenda DEVE SER OBRIGATORIAMENTE EM PORTUGUÊS.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { data: baseImage.data, mimeType: baseImage.mimeType } },
            { text: systemPrompt },
          ],
        },
      });

      let foundImage = false;
      let foundText = "";
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          setResultImage(`data:image/png;base64,${part.inlineData.data}`);
          foundImage = true;
        } else if (part.text) {
          foundText += part.text;
        }
      }
      
      setAiCaption(foundText.trim());
      if (!foundImage) setError("L'AI non ha generato l'immagine. Riprova con un prompt diverso.");
    } catch (err: any) {
      setError(err.message || "Errore durante l'elaborazione AI.");
    } finally {
      setIsProcessing(false);
    }
  };

  const triggerWebhook = async () => {
    if (!resultImage) return;
    setWebhookStatus(WebhookStatus.LOADING);
    try {
      const bodyPayload = {
        timestamp: new Date().toISOString(),
        source: 'AI Image Lab',
        caption: aiCaption,
        fileData: resultImage.split(',')[1],
        fileMime: 'image/png',
        fileName: 'transformed-content.png'
      };
      
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });

      if (response.ok) {
        setWebhookStatus(WebhookStatus.SUCCESS);
        setTimeout(() => setWebhookStatus(WebhookStatus.IDLE), 3000);
      } else {
        throw new Error(`Status: ${response.status}`);
      }
    } catch (err) {
      console.error("Webhook Error:", err);
      setWebhookStatus(WebhookStatus.ERROR);
      setTimeout(() => setWebhookStatus(WebhookStatus.IDLE), 4000);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto px-4">
      <header className="flex flex-col md:flex-row items-center justify-between mb-10 gap-4">
        <div className="text-center md:text-left">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500 mb-2">AI Image Lab</h1>
          <p className="text-slate-400">Design & Copywriting Automato (Português)</p>
        </div>
        <button 
          onClick={resetAll}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-red-900/40 text-slate-300 hover:text-red-200 border border-slate-700 hover:border-red-500/50 rounded-lg text-xs font-bold transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          PULISCI TUTTO
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="glass p-6 rounded-2xl space-y-6 shadow-xl border-white/5">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-widest">1. Carica Immagine Sorgente</label>
              <div 
                onClick={() => fileInputRef.current?.click()} 
                className="aspect-video border-2 border-dashed border-slate-700 rounded-xl overflow-hidden cursor-pointer bg-black/40 hover:border-purple-500/50 transition-colors flex items-center justify-center group"
              >
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                {baseImage ? (
                  <img src={`data:${baseImage.mimeType};base64,${baseImage.data}`} className="h-full w-full object-contain" alt="Original" />
                ) : (
                  <div className="text-center">
                    <svg className="w-10 h-10 text-slate-700 group-hover:text-purple-500 mx-auto mb-2 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-slate-600 font-medium">Trascina o clicca</span>
                  </div>
                )}
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-widest">2. Specifiche Modifica (Prompt)</label>
              <textarea 
                value={prompt} 
                onChange={(e) => setPrompt(e.target.value)} 
                placeholder="Esempio: Transforme o fundo em um escritório futurista ao pôr do sol..." 
                className="w-full bg-black/60 border border-slate-700 rounded-xl p-4 text-sm h-32 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none transition-all placeholder:text-slate-700" 
              />
            </div>
            
            <button 
              onClick={processImage} 
              disabled={isProcessing || !baseImage || !prompt} 
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold text-white shadow-lg shadow-purple-900/20 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <div className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>GERANDO CONTEÚDO...</span>
                </div>
              ) : 'INICIAR TRANSFORMAÇÃO AI'}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass p-6 rounded-2xl flex flex-col min-h-[500px] shadow-xl border-white/5">
            <h3 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest">Preview & Automação</h3>
            
            <div className="flex-1 flex flex-col space-y-6">
              {resultImage ? (
                <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
                  <div className="relative group">
                    <img src={resultImage} className="w-full rounded-xl shadow-2xl border border-white/10" alt="Result" />
                    <div className="absolute top-2 right-2 px-2 py-1 bg-purple-600 rounded text-[10px] font-bold uppercase tracking-tighter">AI Generated</div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-[10px] font-bold text-purple-400 uppercase tracking-widest">Legenda em Português (Editável ✍️)</label>
                        <span className="text-[9px] text-slate-500 italic">Clique para editar</span>
                      </div>
                      <textarea 
                        value={aiCaption}
                        onChange={(e) => setAiCaption(e.target.value)}
                        className="w-full bg-purple-500/5 border border-purple-500/20 p-4 rounded-xl text-sm text-slate-200 italic h-32 focus:ring-1 focus:ring-purple-400 outline-none resize-none scrollbar-hide"
                        placeholder="A legenda aparecerá aqui..."
                      />
                    </div>
                    
                    <div className="pt-2">
                      <WebhookButton onClick={triggerWebhook} status={webhookStatus} />
                      <p className="text-[10px] text-slate-500 text-center mt-3">Enviar imagem e legenda diretamente para o n8n</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-800 rounded-xl bg-black/10">
                  {isProcessing ? (
                    <div className="flex flex-col items-center gap-4">
                      <div className="relative">
                        <div className="w-12 h-12 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-2 h-2 bg-pink-500 rounded-full animate-ping" />
                        </div>
                      </div>
                      <span className="text-slate-400 text-sm animate-pulse font-medium">Redesenhando a realidade...</span>
                    </div>
                  ) : (
                    <div className="text-center px-10">
                      <svg className="w-12 h-12 text-slate-800 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.641.32a4 4 0 01-2.574.345l-1.428-.286a2 2 0 00-1.571.303l-1.393.929m12.336-2.091l.154.615a2 2 0 01-1.353 2.378l-1.341.447a2 2 0 01-2.09-.567l-1.051-1.051a2 2 0 01-.567-2.09l.447-1.341a2 2 0 012.378-1.353l.615.154" />
                      </svg>
                      <p className="text-slate-600 text-sm italic">Configure os parâmetros à esquerda para gerar o resultado</p>
                    </div>
                  )}
                </div>
              )}
              
              {error && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-400 animate-bounce">
                  <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="text-xs font-medium">{error}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageLabView;
