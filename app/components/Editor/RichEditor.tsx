'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Save, Download, Mic, MicOff, SpellCheck,
  CheckCircle, Loader2, AlertCircle, FileText, X,
  ChevronDown, BookOpen, Wand2, Volume2, Keyboard, ScrollText
} from 'lucide-react';
import { useSimpleMode } from '../UI/SimpleModeContext';
import { exportToWord } from '@/lib/export';
import BengaliKeyboard from './BengaliKeyboard';

interface Props {
  bookId: string;
  bookTitle: string;
  initialText: string;
  initialMode?: boolean;
}

type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';
type SpellStatus = 'idle' | 'checking' | 'done' | 'error';


function exportToPDF(text: string, title: string) {
  // Dynamically import jsPDF to avoid SSR issues
  import('jspdf').then(({ default: jsPDF }) => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    const pageW = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxW = pageW - margin * 2;
    const lines = doc.splitTextToSize(text, maxW);
    let y = margin + 10;
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(title, margin, y);
    y += 10;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    lines.forEach((line: string) => {
      if (y > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += 6;
    });
    doc.save(`${title.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.pdf`);
  });
}

export default function RichEditor({ bookId, bookTitle, initialText, initialMode = false }: Props) {
  const { simpleMode } = useSimpleMode();
  const [text, setText] = useState(initialText);
  const [isReadingMode, setIsReadingMode] = useState(initialMode);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [spellStatus, setSpellStatus] = useState<SpellStatus>('idle');
  const [correctedText, setCorrectedText] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  
  // Phonetic Typing State
  const [language, setLanguage] = useState<'EN' | 'BN'>('BN');
  const [isMobile, setIsMobile] = useState(false);
  const [isTransliterating, setIsTransliterating] = useState(false);

  useEffect(() => {
    setIsMobile(/Mobi|Android/i.test(navigator.userAgent));
  }, []);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const charCount = text.length;

  // ── Auto-save (debounced 3s) ─────────────────
  const saveToServer = useCallback(async (content: string) => {
    setSaveStatus('saving');
    try {
      const res = await fetch(`/api/books/${bookId}/document`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ compiledText: content }),
      });
      setSaveStatus(res.ok ? 'saved' : 'error');
    } catch {
      setSaveStatus('error');
    }
  }, [bookId]);

  const handleTextChange = (val: string) => {
    setText(val);
    setSaveStatus('unsaved');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => saveToServer(val), 3000);
  };

  // Manual save (Ctrl+S)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        saveToServer(text);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [text, saveToServer]);

  // Cleanup timer on unmount
  useEffect(() => () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); }, []);

  // ── Phonetic Typing Handler ──────────────────
  const handleKeyDown = async (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Only trigger if typing Bengali on Desktop
    if (language !== 'BN' || isMobile) return;

    if (e.key === ' ' || e.key === 'Enter') {
      const el = e.currentTarget;
      const cursor = el.selectionStart;
      const textBeforeCursor = text.slice(0, cursor);

      // Match the last English word before the cursor
      const match = textBeforeCursor.match(/([a-zA-Z]+)$/);
      if (match) {
        e.preventDefault(); // Pause the space/enter
        const word = match[1];
        const start = match.index!;
        setIsTransliterating(true);

        try {
          const res = await fetch(`https://inputtools.google.com/request?text=${word}&itc=bn-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`);
          const data = await res.json();
          const charToInsert = e.key === 'Enter' ? '\n' : ' ';
          
          if (data[0] === 'SUCCESS' && data[1][0][1][0]) {
            const bengaliWord = data[1][0][1][0];
            const newText = text.slice(0, start) + bengaliWord + charToInsert + text.slice(cursor);
            handleTextChange(newText);

            setTimeout(() => {
              if (textareaRef.current) {
                const newPos = start + bengaliWord.length + 1;
                textareaRef.current.setSelectionRange(newPos, newPos);
              }
            }, 10);
          } else {
            // Fallback
            handleTextChange(text.slice(0, cursor) + charToInsert + text.slice(cursor));
            setTimeout(() => textareaRef.current?.setSelectionRange(cursor + 1, cursor + 1), 10);
          }
        } catch {
          const charToInsert = e.key === 'Enter' ? '\n' : ' ';
          handleTextChange(text.slice(0, cursor) + charToInsert + text.slice(cursor));
          setTimeout(() => textareaRef.current?.setSelectionRange(cursor + 1, cursor + 1), 10);
        } finally {
          setIsTransliterating(false);
        }
      }
    }
  };

  // ── Virtual Keyboard Handlers ────────────────
  const handleVirtualKeyPress = (char: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const newText = text.slice(0, start) + char + text.slice(end);
    handleTextChange(newText);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + char.length, start + char.length);
    }, 10);
  };

  const handleVirtualBackspace = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    
    if (start === end && start > 0) {
      const newText = text.slice(0, start - 1) + text.slice(start);
      handleTextChange(newText);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start - 1, start - 1);
      }, 10);
    } else if (start !== end) {
      const newText = text.slice(0, start) + text.slice(end);
      handleTextChange(newText);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start, start);
      }, 10);
    } else {
      el.focus();
    }
  };

  // ── Voice Input ──────────────────────────────
  const startListening = () => {
    setVoiceError(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setVoiceError(simpleMode ? 'আপনার ব্রাউজার ভয়েস সমর্থন করে না।' : 'Voice input not supported. Use Chrome/Edge.');
      return;
    }
    const recognition = new SR();
    recognition.lang = 'bn-BD';
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (e: any) => {
      const transcript = Array.from(e.results as any[])
        .map((r: any) => r[0].transcript)
        .join(' ');
      const textarea = textareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const newText = text.slice(0, start) + transcript + ' ' + text.slice(start);
        handleTextChange(newText);
      }
    };
    recognition.onerror = (e: any) => {
      setVoiceError(simpleMode ? 'ভয়েস ইনপুট ব্যর্থ।' : `Voice error: ${e.error}`);
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  // ── Spell Check ──────────────────────────────
  const handleSpellCheck = async () => {
    if (!text.trim()) return;
    setSpellStatus('checking');
    setCorrectedText(null);
    try {
      const res = await fetch('/api/spellcheck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (res.ok) {
        setCorrectedText(data.correctedText);
        setSpellStatus('done');
      } else {
        setSpellStatus('error');
      }
    } catch {
      setSpellStatus('error');
    }
  };

  const acceptCorrection = () => {
    if (correctedText) {
      handleTextChange(correctedText);
      setCorrectedText(null);
      setSpellStatus('idle');
    }
  };

  const saveIndicator = {
    saved: { icon: <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />, label: simpleMode ? 'সংরক্ষিত' : 'Saved' },
    saving: { icon: <Loader2 className="w-3.5 h-3.5 text-gray-400 animate-spin" />, label: simpleMode ? 'সংরক্ষণ হচ্ছে...' : 'Saving...' },
    unsaved: { icon: <div className="w-2 h-2 rounded-full bg-amber-400" />, label: simpleMode ? 'পরিবর্তিত' : 'Unsaved' },
    error: { icon: <AlertCircle className="w-3.5 h-3.5 text-red-400" />, label: simpleMode ? 'ত্রুটি' : 'Save error' },
  }[saveStatus];

  return (
    <div className="h-[calc(100vh-5rem)] flex flex-col bg-[#fafafc]">

      {/* ── Editor Top Bar ────────────────────── */}
      <div className="flex-shrink-0 bg-white border-b border-gray-100 px-6 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          {/* Left: back + title */}
          <div className="flex items-center gap-4 min-w-0">
            <Link href="/" className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 font-semibold transition-all flex-shrink-0">
              <ArrowLeft className="w-4 h-4" />
              {simpleMode ? 'ফিরুন' : 'Library'}
            </Link>
            <div className="w-px h-5 bg-gray-200" />
            <h1 className="text-lg font-black text-gray-900 bengali-font truncate">{bookTitle}</h1>
          </div>

          {/* Right: tools */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Save status (Hidden in Reading Mode) */}
            {!isReadingMode && (
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-400 font-medium px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-100">
                {saveIndicator.icon}
                {saveIndicator.label}
              </div>
            )}

            {/* Reading Mode Toggle */}
            <button
              onClick={() => setIsReadingMode(!isReadingMode)}
              title={simpleMode ? 'পড়ার মোড' : 'Reading Mode'}
              className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                isReadingMode
                  ? 'bg-amber-100 text-amber-900 border-amber-300 shadow-inner'
                  : 'bg-white text-gray-500 border-gray-200 hover:text-amber-700 hover:border-amber-200 hover:bg-amber-50'
              }`}
            >
              {isReadingMode ? <BookOpen className="w-4 h-4" /> : <ScrollText className="w-4 h-4" />}
              <span className="hidden sm:inline">
                {isReadingMode ? (simpleMode ? 'সম্পাদনা করুন' : 'Edit Mode') : (simpleMode ? 'পড়ুন' : 'Reading Mode')}
              </span>
            </button>

            {/* Virtual Keyboard Toggle (Hidden in Reading Mode) */}
            {!isReadingMode && (
              <button
                onClick={() => setShowKeyboard(!showKeyboard)}
                title={simpleMode ? 'ভার্চুয়াল কিবোর্ড' : 'Virtual Keyboard'}
                className={`flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl transition-all border ${
                  showKeyboard
                    ? 'bg-emerald-100 border-emerald-300 text-emerald-700 shadow-inner'
                    : 'bg-white border-gray-200 text-gray-400 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50'
                }`}
              >
                <Keyboard className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}

            {/* Language Toggle (Desktop Only, Hidden in Reading Mode) */}
            {!isMobile && !isReadingMode && (
              <div className="hidden sm:flex items-center bg-gray-100 rounded-xl p-1 border border-gray-200 shadow-inner">
                <button
                  onClick={() => setLanguage('EN')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    language === 'EN' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('BN')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all bengali-font ${
                    language === 'BN' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  বাংলা
                </button>
              </div>
            )}

            {/* Spell Check button (Hidden in Reading Mode) */}
            {!isReadingMode && (
              <button
                onClick={handleSpellCheck}
                disabled={spellStatus === 'checking'}
                className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:text-emerald-600 hover:border-emerald-300 transition-all disabled:opacity-50"
              >
                {spellStatus === 'checking'
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <Wand2 className="w-4 h-4" />}
                {simpleMode ? 'বানান ঠিক করুন' : 'Spell Check'}
              </button>
            )}

            {/* Voice button (Hidden in Reading Mode) */}
            {!isReadingMode && (
              <button
                onClick={isListening ? stopListening : startListening}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  isListening
                    ? 'bg-red-500 text-white border border-red-500 animate-pulse'
                    : 'border border-gray-200 text-gray-600 hover:text-emerald-600 hover:border-emerald-300'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span className="hidden lg:inline">
                  {isListening ? (simpleMode ? 'থামুন' : 'Stop') : (simpleMode ? 'কথা বলুন' : 'Voice')}
                </span>
              </button>
            )}

            {/* Export dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowExport(!showExport)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-900 text-white text-sm font-bold hover:bg-black transition-all"
              >
                <Download className="w-4 h-4" />
                {simpleMode ? 'ডাউনলোড' : 'Export'}
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {showExport && (
                <div className="absolute right-0 top-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl p-2 w-52 z-50">
                  <button
                    onClick={() => { exportToWord(text, bookTitle); setShowExport(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all"
                  >
                    <FileText className="w-4 h-4 text-blue-500" />
                    {simpleMode ? 'Word ফাইল (.docx)' : 'Download as Word (.docx)'}
                  </button>
                  <button
                    onClick={() => { exportToPDF(text, bookTitle); setShowExport(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all"
                  >
                    <BookOpen className="w-4 h-4 text-red-500" />
                    {simpleMode ? 'PDF ফাইল (.pdf)' : 'Download as PDF (.pdf)'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Alerts ───────────────────────────── */}
      {voiceError && (
        <div className="flex-shrink-0 bg-red-50 border-b border-red-100 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-red-600 text-sm font-medium">
            <AlertCircle className="w-4 h-4" />
            {voiceError}
          </div>
          <button onClick={() => setVoiceError(null)}><X className="w-4 h-4 text-red-400" /></button>
        </div>
      )}

      {isListening && (
        <div className="flex-shrink-0 bg-red-50 border-b border-red-100 px-6 py-2.5 flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-red-600 text-sm font-bold">
            {simpleMode ? '🎙️ শুনছি... বাংলায় কথা বলুন' : '🎙️ Listening... Speak in Bengali (bn-BD)'}
          </span>
        </div>
      )}

      {/* ── Spell Check Result Banner ────────── */}
      {spellStatus === 'done' && correctedText && (
        <div className="flex-shrink-0 bg-emerald-50 border-b border-emerald-100 px-6 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <Wand2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <p className="text-sm font-semibold text-emerald-800">
                {simpleMode ? 'AI বানান সংশোধন করেছে।' : 'AI spell check complete. Review the corrected version:'}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => { setCorrectedText(null); setSpellStatus('idle'); }}
                className="px-4 py-2 rounded-xl border border-emerald-200 text-emerald-700 text-sm font-bold hover:bg-emerald-50 transition-all"
              >
                {simpleMode ? 'বাতিল' : 'Discard'}
              </button>
              <button
                onClick={acceptCorrection}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-500 transition-all"
              >
                {simpleMode ? 'সংশোধন গ্রহণ করুন ✓' : 'Accept Corrections ✓'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Main Editor Area ─────────────────── */}
      <div className={`flex-1 overflow-x-hidden overflow-y-auto flex flex-col w-full mx-auto px-4 sm:px-6 py-6 transition-all ${isReadingMode ? 'max-w-4xl bg-[#fdfaf5]' : 'max-w-5xl'}`}>
        {isReadingMode ? (
          <div className="w-full flex-1">
            <h1 className="text-3xl sm:text-4xl font-black text-gray-900 bengali-font mb-8 text-center pb-8 border-b border-gray-200/50">
              {bookTitle}
            </h1>
            <div className={`prose prose-lg mx-auto w-full max-w-none whitespace-pre-wrap leading-[2.2] tracking-wide text-[#2b2b2b] bengali-font pb-20 ${simpleMode ? 'text-3xl' : 'text-2xl lg:text-[26px]'}`}>
              {text || (simpleMode ? 'কোনো লেখা নেই।' : 'No content to read.')}
            </div>
          </div>
        ) : (
          <>
            <textarea
              ref={textareaRef}
              value={spellStatus === 'done' && correctedText ? correctedText : text}
              onChange={e => {
                if (spellStatus === 'done' && correctedText) {
                  setCorrectedText(e.target.value);
                } else {
                  handleTextChange(e.target.value);
                }
              }}
              onKeyDown={handleKeyDown}
              placeholder={simpleMode
                ? 'এখানে বাংলায় লিখুন বা স্ক্যান করা লেখা সম্পাদনা করুন...'
                : 'Your scanned Bengali text appears here. Edit, voice-type, or write directly...'}
              className={`flex-1 w-full resize-none focus:outline-none bengali-font leading-relaxed bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-8 transition-colors ${
                spellStatus === 'done' && correctedText
                  ? 'border-emerald-300 bg-emerald-50/20'
                  : 'focus:border-emerald-200'
              } ${simpleMode ? 'text-3xl' : 'text-2xl'}`}
              spellCheck={false}
            />

            {/* Bottom stats bar */}
            <div className="flex items-center justify-between pt-3 text-xs text-gray-400 font-medium pb-2">
              <div className="flex items-center gap-4">
                <span>{wordCount} {simpleMode ? 'শব্দ' : 'words'}</span>
                <span>{charCount} {simpleMode ? 'অক্ষর' : 'characters'}</span>
              </div>
              {spellStatus === 'done' && correctedText && (
                <span className="text-emerald-600 font-semibold">
                  {simpleMode ? '✨ সংশোধিত সংস্করণ দেখাচ্ছে' : '✨ Showing corrected version'}
                </span>
              )}
              <div className="hidden sm:flex items-center gap-1.5 text-gray-300">
                <span>{simpleMode ? 'Ctrl+S = সংরক্ষণ' : 'Ctrl+S to save'}</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Click outside export menu */}
      {showExport && (
        <div className="fixed inset-0 z-40" onClick={() => setShowExport(false)} />
      )}

      {/* ── Virtual Keyboard ────────────────────── */}
      {showKeyboard && (
        <BengaliKeyboard
          onKeyPress={handleVirtualKeyPress}
          onBackspace={handleVirtualBackspace}
          onSpace={() => handleVirtualKeyPress(' ')}
          onClose={() => setShowKeyboard(false)}
        />
      )}
    </div>
  );
}
