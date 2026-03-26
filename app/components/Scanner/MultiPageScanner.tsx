'use client';

import { useState, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Upload, Camera, X, ChevronRight, Loader2,
  CheckCircle, AlertCircle, FileImage, BookOpen, Sparkles, ArrowLeft, FileText, FilePlus
} from 'lucide-react';
import { useSimpleMode } from '../UI/SimpleModeContext';
import Link from 'next/link';

interface ScannedPage {
  id: string; file: File; preview: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  text: string; error?: string;
}

type Step = 'name' | 'upload' | 'processing' | 'done';

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function MultiPageScanner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const existingBookId = searchParams.get('bookId');
  const { simpleMode } = useSimpleMode();

  const [step, setStep] = useState<Step>(existingBookId ? 'upload' : 'name');
  const [bookTitle, setBookTitle] = useState('');
  const [bookId, setBookId] = useState<string | null>(existingBookId);
  const [pages, setPages] = useState<ScannedPage[]>([]);
  const [creating, setCreating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Step 1: Create Book ──────────────────────
  const handleCreateBook = async () => {
    if (!bookTitle.trim()) return;
    setCreating(true);
    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: bookTitle.trim() }),
      });
      const book = await res.json();
      setBookId(book.id);
      setStep('upload');
    } finally {
      setCreating(false);
    }
  };

  // ── File Handling ────────────────────────────
  const addFiles = useCallback((files: FileList | File[]) => {
    const docxType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    const arr = Array.from(files).filter(f => 
      f.type.startsWith('image/') || 
      f.type === 'application/pdf' ||
      f.type === docxType
    );
    setPages(prev => [
      ...prev,
      ...arr.map(file => ({
        id: crypto.randomUUID(),
        file,
        preview: file.type === 'application/pdf' ? 'pdf-icon' : 
                 file.type === docxType ? 'docx-icon' : URL.createObjectURL(file),
        status: 'pending' as const,
        text: '',
      })),
    ]);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  }, [addFiles]);

  // ── Step 3: OCR All Pages ────────────────────
  const handleStartOCR = async () => {
    if (!bookId || pages.length === 0) return;
    setStep('processing');
    
    // Find how many pages already exist to offset the page number
    let pageOffset = 0;
    let existingText = '';
    
    if (existingBookId) {
      try {
        const [pagesRes, docRes] = await Promise.all([
          fetch(`/api/books/${bookId}/pages`),
          fetch(`/api/books/${bookId}/document`)
        ]);
        if (pagesRes.ok) {
          const dbPages = await pagesRes.json();
          pageOffset = dbPages?.length || 0;
        }
        if (docRes.ok) {
          const doc = await docRes.json();
          existingText = doc?.compiledText || '';
        }
      } catch (err) {
        console.error("Failed to fetch existing book data:", err);
      }
    }

    const results = [...pages];

    for (let i = 0; i < results.length; i++) {
      results[i] = { ...results[i], status: 'processing' };
      setPages([...results]);
      try {
        const base64 = await fileToBase64(results[i].file);
        const res = await fetch('/api/ocr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            base64Image: base64, 
            mimeType: results[i].file.type, 
            bookId, 
            pageNumber: pageOffset + i + 1 
          }),
        });
        const data = await res.json();
        if (!res.ok) {
           throw new Error(data.message || 'OCR Failed');
        }
        results[i] = { ...results[i], status: 'done', text: data.text ?? '' };
      } catch (err: any) {
        results[i] = { ...results[i], status: 'error', error: err.message };
      }
      setPages([...results]);
    }

    // Compile new pages
    const newCompiled = results
      .filter(p => p.status === 'done' && p.text.trim().length > 0)
      .sort((a, b) => pages.indexOf(a) - pages.indexOf(b))
      .map(p => p.text)
      .join('\n\n\n');

    const finalCompiled = existingText 
      ? existingText + '\n\n────────────────────\n\n' + newCompiled
      : newCompiled;

    if (finalCompiled && bookId) {
      await fetch(`/api/books/${bookId}/document`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ compiledText: finalCompiled }),
      });
    }
    setStep('done');
  };

  const doneCount = pages.filter(p => p.status === 'done').length;
  const errorCount = pages.filter(p => p.status === 'error').length;

  // ── Render ────────────────────────────────────

  if (step === 'name') return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center bg-[#fafafc] px-6 py-16">
      <div className="w-full max-w-lg text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner">
          <BookOpen className="w-10 h-10 text-emerald-600" />
        </div>
        <h1 className="text-3xl font-black text-gray-900 mb-2">
          {simpleMode ? 'নতুন বই তৈরি করুন' : 'Name Your Book'}
        </h1>
        <p className="text-gray-400 mb-8">
          {simpleMode ? 'বইয়ের নাম দিন।' : 'Give your book a title. You\'ll scan pages next.'}
        </p>
        <input
          autoFocus
          type="text"
          placeholder={simpleMode ? 'বইয়ের নাম লিখুন...' : 'e.g. আমার কবিতার সংকলন ২০২৪'}
          value={bookTitle}
          onChange={e => setBookTitle(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleCreateBook()}
          className="w-full px-6 py-4 text-xl border-2 border-gray-200 rounded-2xl bengali-font focus:outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 transition-all mb-4 text-center"
        />
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/" className="w-full sm:flex-1 py-4 sm:py-3.5 rounded-xl sm:rounded-2xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 flex items-center justify-center gap-2 transition-all">
            <ArrowLeft className="w-4 h-4" />
            {simpleMode ? 'ফিরে যান' : 'Back'}
          </Link>
          <button
            onClick={handleCreateBook}
            disabled={creating || !bookTitle.trim()}
            className="w-full sm:flex-1 py-4 sm:py-3.5 rounded-xl sm:rounded-2xl bg-gray-900 text-white font-bold text-base sm:text-lg hover:bg-black transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {creating ? <Loader2 className="w-5 h-5 animate-spin" /> : <ChevronRight className="w-5 h-5" />}
            {simpleMode ? 'পরবর্তী' : 'Next: Add Pages'}
          </button>
        </div>
      </div>
    </div>
  );

  if (step === 'upload') return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#fafafc] px-6 py-12">
      <div className="max-w-3xl mx-auto">
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-10">
          <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
            <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-black">✓</div>
            {simpleMode ? 'বই তৈরি' : 'Book Created'}
          </div>
          <div className="flex-1 h-px bg-emerald-200" />
          <div className="flex items-center gap-2 text-gray-900 font-bold text-sm">
            <div className="w-6 h-6 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-black">2</div>
            {simpleMode ? 'পৃষ্ঠা যোগ করুন' : 'Add Pages'}
          </div>
          <div className="flex-1 h-px bg-gray-200" />
          <div className="flex items-center gap-2 text-gray-400 font-bold text-sm">
            <div className="w-6 h-6 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center text-xs font-black">3</div>
            {simpleMode ? 'প্রক্রিয়াকরণ' : 'Process'}
          </div>
        </div>

        <h2 className="text-2xl font-black text-gray-900 mb-2">
          {simpleMode ? 'ছবি বা PDF যোগ করুন' : 'Add Your Pages or PDFs'}
        </h2>
        <p className="text-gray-400 mb-6">
          {simpleMode
            ? 'হাতে লেখা পৃষ্ঠার ছবি বা PDF আপলোড করুন।'
            : 'Upload photos or scanned PDFs of your handwritten pages.'}
        </p>

        {/* Drop Zone */}
        <div
          onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-10 text-center transition-all mb-6 ${
            isDragging ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 bg-white'
          }`}
        >
          {/* Hidden Inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={e => {
              if (e.target.files && e.target.files.length > 0) {
                addFiles(e.target.files);
                e.target.value = ''; // Reset for consecutive same-file uploads
              }
            }}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            multiple
            className="hidden"
            onChange={e => {
              if (e.target.files && e.target.files.length > 0) {
                addFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />

          <div className="flex flex-col items-center gap-6 w-full">
            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex flex-col items-center justify-center">
              <Upload className="w-8 h-8 text-emerald-500" />
            </div>
            
            <div>
              <p className="font-bold text-gray-800 text-lg sm:text-sidebar mb-1">
                {simpleMode ? 'আপনার নথিপত্র আপলোড করুন' : 'Choose how to add your pages'}
              </p>
              <p className="text-gray-400 text-sm hidden sm:block">
                {simpleMode ? 'ড্র্যাগ এবং ড্রপ করুন' : 'Drag and drop files here, or use the buttons below'}
              </p>
            </div>

            {/* Explicit Upload Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm mt-2">
              <button
                onClick={() => cameraInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white px-6 py-4 sm:py-3 rounded-xl font-bold text-sm hover:bg-emerald-700 transition-all shadow-md active:scale-95"
              >
                <Camera className="w-5 h-5 sm:w-4 sm:h-4" />
                {simpleMode ? 'ক্যামেরা দিয়ে ছবি তুলুন' : 'Take Photo (Camera)'}
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 bg-gray-900 text-white px-6 py-4 sm:py-3 rounded-xl font-bold text-sm hover:bg-black transition-all shadow-md active:scale-95"
              >
                <FilePlus className="w-5 h-5 sm:w-4 sm:h-4" />
                {simpleMode ? 'ফাইল/PDF নির্বাচন করুন' : 'Upload Files / PDF'}
              </button>
            </div>
          </div>
        </div>

        {/* Page Previews */}
        {pages.length > 0 && (
          <div className="mb-6">
            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-3">
              {simpleMode ? `${pages.length}টি পৃষ্ঠা` : `${pages.length} page${pages.length > 1 ? 's' : ''} added`}
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {pages.map((page, i) => (
                <div key={page.id} className="relative group aspect-[3/4] rounded-xl overflow-hidden border border-gray-100 shadow-sm bg-gray-50">
                  {page.preview === 'pdf-icon' ? (
                    <div className="w-full h-full flex flex-col items-center justify-center text-red-500 bg-white absolute inset-0">
                      <FileText className="w-10 h-10 mb-2 opacity-80" />
                      <span className="text-[10px] font-bold px-3 text-center break-all text-gray-600 line-clamp-3">
                        {page.file.name}
                      </span>
                    </div>
                  ) : page.preview === 'docx-icon' ? (
                    <div className="w-full h-full flex flex-col items-center justify-center text-blue-600 bg-white absolute inset-0">
                      <FileText className="w-10 h-10 mb-2 opacity-80" />
                      <span className="text-[10px] font-bold px-3 text-center break-all text-gray-600 line-clamp-3">
                        {page.file.name}
                      </span>
                    </div>
                  ) : (
                    <img src={page.preview} alt={`Page ${i + 1}`} className="w-full h-full object-cover" />
                  )}
                  
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button
                      onClick={e => { e.stopPropagation(); setPages(prev => prev.filter(p => p.id !== page.id)); }}
                      className="bg-red-500 text-white rounded-full p-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="absolute bottom-1.5 left-1.5 bg-black/60 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md">{i + 1}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/" className="w-full sm:w-auto px-6 py-4 sm:py-3.5 rounded-xl sm:rounded-2xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 flex items-center justify-center gap-2 transition-all">
            <ArrowLeft className="w-4 h-4" />
            {simpleMode ? 'ফিরে যান' : 'Back'}
          </Link>
          <button
            onClick={handleStartOCR}
            disabled={pages.length === 0}
            className="w-full sm:flex-1 py-4 sm:py-3.5 rounded-xl sm:rounded-2xl bg-emerald-600 text-white font-bold text-base sm:text-lg hover:bg-emerald-500 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
          >
            <Sparkles className="w-5 h-5" />
            {simpleMode ? 'OCR শুরু করুন' : `Start OCR (${pages.length} pages)`}
          </button>
        </div>
      </div>
    </div>
  );

  if (step === 'processing') return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#fafafc] px-6 py-16">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center mx-auto mb-6 relative">
            <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 mb-2">
            {simpleMode ? 'প্রক্রিয়াকরণ চলছে...' : 'Extracting Bengali Text'}
          </h2>
          <p className="text-gray-400">
            {simpleMode ? 'প্রতিটি পৃষ্ঠা থেকে বাংলা লেখা পড়া হচ্ছে।' : 'AI is reading each page. This may take a moment.'}
          </p>
        </div>
        <div className="space-y-3">
          {pages.map((page, i) => (
            <div key={page.id} className="flex items-center gap-4 bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              {page.preview === 'pdf-icon' || page.preview === 'docx-icon' ? (
                <div className={`w-12 h-16 rounded-lg flex-shrink-0 flex items-center justify-center ${page.preview === 'pdf-icon' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-600'}`}>
                  <FileText className="w-6 h-6" />
                </div>
              ) : (
                <img src={page.preview} className="w-12 h-16 object-cover rounded-lg flex-shrink-0" alt="" />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-700 text-sm">{simpleMode ? `পৃষ্ঠা ${i + 1}` : `Page ${i + 1}`}</p>
                <p className="text-xs text-gray-400 truncate mt-0.5">
                  {page.status === 'done' ? (page.text.slice(0, 60) + '...') :
                    page.status === 'error' ? page.error :
                    page.status === 'processing' ? (simpleMode ? 'পড়া হচ্ছে...' : 'Reading...') :
                    (simpleMode ? 'অপেক্ষায়...' : 'Waiting...')}
                </p>
              </div>
              <div className="flex-shrink-0">
                {page.status === 'done' && <CheckCircle className="w-6 h-6 text-emerald-500" />}
                {page.status === 'error' && <AlertCircle className="w-6 h-6 text-red-400" />}
                {page.status === 'processing' && <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />}
                {page.status === 'pending' && <div className="w-6 h-6 rounded-full border-2 border-gray-200" />}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Done step
  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center bg-[#fafafc] px-6 py-16">
      <div className="w-full max-w-lg text-center">
        <div className="w-24 h-24 bg-emerald-50 rounded-3xl flex items-center justify-center mx-auto mb-8">
          <CheckCircle className="w-12 h-12 text-emerald-500" />
        </div>
        <h2 className="text-3xl font-black text-gray-900 mb-3">
          {simpleMode ? 'সম্পন্ন হয়েছে!' : 'Extraction Complete!'}
        </h2>
        <p className="text-gray-400 mb-2">
          <span className="font-bold text-emerald-600">{doneCount}</span>{' '}
          {simpleMode ? 'পৃষ্ঠা সফলভাবে পড়া হয়েছে' : 'pages extracted successfully'}
          {errorCount > 0 && <span className="text-red-400">, {errorCount} {simpleMode ? 'ব্যর্থ' : 'failed'}</span>}
        </p>
        <p className="text-gray-400 text-sm mb-10">
          {simpleMode ? 'সব পৃষ্ঠা এক বইয়ে একত্রিত করা হয়েছে।' : 'All pages compiled into a single document.'}
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/" className="w-full sm:flex-1 py-4 sm:py-3.5 rounded-xl sm:rounded-2xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-all flex items-center justify-center">
            {simpleMode ? 'লাইব্রেরিতে ফিরুন' : 'Back to Library'}
          </Link>
          <Link
            href={`/editor/${bookId}`}
            className="w-full sm:flex-1 py-4 sm:py-3.5 rounded-xl sm:rounded-2xl bg-gray-900 text-white font-bold hover:bg-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-black/10"
          >
            <BookOpen className="w-5 h-5" />
            {simpleMode ? 'সম্পাদক খুলুন' : 'Open Editor'}
          </Link>
        </div>
      </div>
    </div>
  );
}
