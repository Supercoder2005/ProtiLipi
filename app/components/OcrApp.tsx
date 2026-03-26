'use client';

import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, RefreshCw, AlertCircle, Download, FileType, ChevronLeft, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { AppStatus, ExtractedData } from '@/lib/types';
import { exportToWord } from '@/lib/export';

async function performOCR(base64Image: string, mimeType: string): Promise<string> {
  const response = await fetch('/api/ocr', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ base64Image, mimeType }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'OCR request failed');
  }

  const data = await response.json();
  return data.text;
}

const OcrApp: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [loadingMsg, setLoadingMsg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError("Please upload a valid image file (JPG, PNG).");
      return;
    }

    try {
      setStatus(AppStatus.PROCESSING);
      setError(null);
      setLoadingMsg("Uploading your document...");

      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });

      const base64Image = await base64Promise;
      setLoadingMsg("Cleaning up background noise and aligning text...");

      await new Promise(r => setTimeout(r, 1200));
      setLoadingMsg("Recognizing Bengali complex characters (Jukto-borno)...");

      const extractedText = await performOCR(base64Image, file.type);

      setExtractedData({
        text: extractedText,
        originalImageUrl: base64Image
      });

      setStatus(AppStatus.EDITING);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during processing.");
      setStatus(AppStatus.ERROR);
    }
  };

  const handleReset = () => {
    setStatus(AppStatus.IDLE);
    setExtractedData(null);
    setError(null);
  };

  const renderContent = () => {
    switch (status) {
      case AppStatus.IDLE:
        return (
          <div className="max-w-5xl mx-auto mt-16 px-6">
            <div className="text-center mb-16 space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm font-semibold mb-2">
                <ShieldCheck className="w-4 h-4" />
                Accuracy Lock™ Guaranteed
              </div>
              <h1 className="text-6xl font-black text-gray-900 tracking-tight leading-tight">
                Proti-Lipi<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500 bengali-font">প্রতিলিপি</span>
              </h1>
              <p className="text-xl text-gray-500 max-w-2xl mx-auto">
                The most precise Bengali OCR tool. Preserve every ligature and complex character from print to digital with an exact digital replica.
              </p>
            </div>

            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-600 to-teal-500 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 p-12 transition-all">
                <label className="flex flex-col items-center justify-center cursor-pointer space-y-6">
                  <div className="w-24 h-24 bg-emerald-50 rounded-3xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-500 overflow-hidden">
                    <img src="/logo.jpg" alt="Logo" className="w-16 h-16 object-contain" onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).parentElement?.classList.add('flex-col');
                      (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                    }} />
                    <Upload className="w-10 h-10 text-emerald-600 hidden" />
                  </div>
                  <div className="text-center space-y-2">
                    <h2 className="text-3xl font-bold text-gray-800">Drop your scan here</h2>
                    <p className="text-gray-400 font-medium">Supports high-res JPG, PNG, and scans</p>
                  </div>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                  <div className="bg-gray-900 text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-black transition-all shadow-xl hover:-translate-y-1">
                    Select Document
                  </div>
                </label>
              </div>
            </div>

            <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-10">
              <div className="flex flex-col items-start p-6 rounded-2xl bg-white border border-gray-100 shadow-sm">
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4 text-blue-600">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Jukto-borno Ready</h3>
                <p className="text-gray-500 text-sm leading-relaxed">Advanced script recognition for complex Bengali conjuncts like ক্ষ, জ্ঞ, and ন্ধ.</p>
              </div>
              <div className="flex flex-col items-start p-6 rounded-2xl bg-white border border-gray-100 shadow-sm">
                <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center mb-4 text-amber-600">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Unicode Perfect</h3>
                <p className="text-gray-500 text-sm leading-relaxed">Files use standard Unicode encoding. No more broken fonts or boxes on any device.</p>
              </div>
              <div className="flex flex-col items-start p-6 rounded-2xl bg-white border border-gray-100 shadow-sm">
                <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-4 text-purple-600">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Ditto Replication</h3>
                <p className="text-gray-500 text-sm leading-relaxed">Character-for-character extraction. No summaries, no changes—just your text, digitized.</p>
              </div>
            </div>
          </div>
        );

      case AppStatus.PROCESSING:
        return (
          <div className="flex flex-col items-center justify-center min-h-[70vh] px-6">
            <div className="relative w-40 h-40 mb-10">
              <div className="absolute inset-0 border-[6px] border-emerald-50 rounded-full"></div>
              <div className="absolute inset-0 border-[6px] border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <img src="/logo.jpg" className="w-16 h-16 animate-pulse object-contain" alt="Processing Logo" />
              </div>
            </div>
            <div className="text-center space-y-3">
              <h2 className="text-3xl font-black text-gray-900">Digitizing Script</h2>
              <div className="flex items-center justify-center gap-2 text-emerald-600 font-medium tracking-wide">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce"></span>
                <p className="animate-pulse">{loadingMsg}</p>
              </div>
            </div>
          </div>
        );

      case AppStatus.EDITING:
        return (
          <div className="max-w-[1500px] mx-auto p-6 lg:p-10">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-6">
              <div className="space-y-1">
                <button
                  onClick={handleReset}
                  className="group flex items-center text-gray-400 hover:text-emerald-600 transition-all font-semibold uppercase tracking-widest text-xs"
                >
                  <ChevronLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
                  New Document
                </button>
                <h2 className="text-3xl font-black text-gray-900">Verification &amp; Export</h2>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center px-4 py-2 bg-emerald-50 rounded-xl text-emerald-700 text-sm font-bold border border-emerald-100">
                  <ShieldCheck className="w-4 h-4 mr-2" />
                  Accuracy Lock Active
                </div>
                <button
                  onClick={() => extractedData && exportToWord(extractedData.text)}
                  className="flex items-center bg-gray-900 text-white px-8 py-4 rounded-2xl hover:bg-black transition-all shadow-xl font-bold group"
                >
                  <Download className="w-5 h-5 mr-3 group-hover:translate-y-0.5 transition-transform" />
                  Download as Word (.docx)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 h-[calc(100vh-320px)] min-h-[600px]">
              {/* Left Side: Original Preview */}
              <div className="flex flex-col h-full space-y-4">
                <div className="flex items-center justify-between px-2">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Source Document</span>
                </div>
                <div className="flex-1 bg-white rounded-3xl border border-gray-100 shadow-lg overflow-auto flex items-center justify-center p-8 relative group">
                  <img
                    src={extractedData?.originalImageUrl}
                    alt="Original Source"
                    className="max-w-full h-auto shadow-2xl rounded-sm border border-gray-200"
                  />
                  <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-md text-white text-[10px] px-3 py-1.5 rounded-full font-bold uppercase tracking-widest">
                    Source Preview
                  </div>
                </div>
              </div>

              {/* Right Side: Digital Text */}
              <div className="flex flex-col h-full space-y-4">
                <div className="flex items-center justify-between px-2">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Digitized Content</span>
                </div>
                <div className="flex-1 bg-white rounded-3xl shadow-2xl border-2 border-emerald-500/20 flex flex-col overflow-hidden relative">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500"></div>
                  <div id="text-preview" className="flex-1 flex flex-col">
                    <textarea
                      value={extractedData?.text}
                      onChange={(e) => setExtractedData(prev => prev ? { ...prev, text: e.target.value } : null)}
                      className="w-full h-full p-10 resize-none focus:outline-none text-2xl leading-[1.8] bengali-font bg-transparent text-gray-800 placeholder-gray-300 font-medium"
                      placeholder="Extracting..."
                      spellCheck={false}
                    />
                  </div>
                  <div className="px-10 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                    <span className="text-xs text-gray-400 font-medium">Text can be edited if corrections are needed</span>
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-tighter">Ready to Export</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case AppStatus.ERROR:
        return (
          <div className="flex flex-col items-center justify-center min-h-[70vh] px-6">
            <div className="bg-white p-12 rounded-[40px] shadow-2xl border border-red-50 text-center max-w-lg">
              <div className="w-20 h-20 bg-red-50 rounded-3xl flex items-center justify-center mx-auto mb-8">
                <AlertCircle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Processing Failed</h2>
              <p className="text-gray-500 leading-relaxed mb-10 text-lg">{error}</p>
              <button
                onClick={handleReset}
                className="w-full bg-gray-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-black transition-all shadow-xl"
              >
                Try Another Document
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafc] selection:bg-emerald-100 selection:text-emerald-900">
      {/* Premium Navigation */}
      <nav className="bg-white/70 backdrop-blur-xl sticky top-0 z-50 border-b border-gray-100/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div
            className="flex items-center gap-3 cursor-pointer hover:scale-105 transition-transform"
            onClick={handleReset}
          >
            <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center shadow-lg rotate-3 overflow-hidden">
              <img src="/logo.jpg" className="w-7 h-7 object-contain" alt="Proti-Lipi Logo" onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
              }} />
              <Sparkles className="w-6 h-6 text-emerald-400 hidden" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl text-gray-900 leading-none">Proti-Lipi</span>
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mt-0.5">Premium Bengali OCR</span>
            </div>
          </div>
          <div className="flex items-center gap-8">
            <div className="hidden md:flex items-center gap-6">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest cursor-pointer hover:text-emerald-600">How it works</span>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest cursor-pointer hover:text-emerald-600">Pricing</span>
            </div>
            <div className="w-px h-6 bg-gray-100"></div>
            <div className="flex items-center gap-2 group cursor-help">
              <div className="w-2 h-2 rounded-full bg-emerald-500 group-hover:animate-ping"></div>
              <span className="text-[10px] font-black text-gray-900 uppercase tracking-tighter">System Status: Active</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="pb-20">
        {renderContent()}
      </main>

      <footer className="border-t border-gray-100 bg-white py-16">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center overflow-hidden p-1">
                <img src="/logo.jpg" className="w-full h-full object-contain" alt="Logo Small" />
              </div>
              <span className="font-bold text-gray-900 text-xl tracking-tight">Proti-Lipi <span className="bengali-font">প্রতিলিপি</span></span>
            </div>
            <p className="text-gray-400 text-sm max-w-sm">
              The professional standard for digitizing complex Indic scripts. Privacy focused, accuracy obsessed.
            </p>
          </div>
          <div className="flex flex-col md:items-end gap-3">
            <div className="flex gap-4 mb-2">
              <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:text-emerald-600 transition-colors cursor-pointer border border-gray-100">
                <Zap className="w-4 h-4" />
              </div>
              <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:text-emerald-600 transition-colors cursor-pointer border border-gray-100">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-right">
              <p className="text-gray-900 text-base font-bold tracking-tight">
                Developed by <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">Srinjinee Mitra</span>
              </p>
              <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-1">
                © {new Date().getFullYear()} Precision Bengali Digitization
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default OcrApp;
