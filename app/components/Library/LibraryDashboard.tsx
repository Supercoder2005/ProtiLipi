'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Book, PlusCircle, Trash, Edit3, ArrowRight, Loader2, Camera, FileText, X, BookOpen, ScrollText, Search, BookText, User } from 'lucide-react';
import { useSimpleMode } from '../UI/SimpleModeContext';
import { useSession } from '@/lib/auth-client';

type PageRow = { id: string; pageNumber: number; extractedText: string | null };
type DocumentRow = { id: string; compiledText: string; updatedAt: string };
type Book = {
  id: string; title: string; createdAt: string;
  pages: PageRow[]; document: DocumentRow | null;
};

export default function LibraryDashboard() {
  const { simpleMode } = useSimpleMode();
  const { data: session, isPending } = useSession();
  
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchBooks = useCallback(async () => {
    if (!session) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/books');
      if (res.ok) setBooks(await res.json());
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!isPending) {
      fetchBooks();
    }
  }, [fetchBooks, isPending]);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle.trim() }),
      });
      if (res.ok) {
        const book = await res.json();
        window.location.href = `/scan?bookId=${book.id}`;
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(simpleMode ? 'এই বইটি মুছে ফেলবেন?' : 'Delete this book permanently?')) return;
    await fetch(`/api/books/${id}`, { method: 'DELETE' });
    setBooks(prev => prev.filter(b => b.id !== id));
  };

  const filtered = books.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#fcfdfc] relative overflow-hidden">
      {/* ── Background Decoration ──────────────────── */}
      <div className="absolute top-0 left-0 w-full h-[600px] overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-300/20 rounded-full blur-3xl opacity-50 mix-blend-multiply" />
        <div className="absolute top-[10%] right-[-5%] w-[400px] h-[400px] bg-teal-300/20 rounded-full blur-3xl opacity-50 mix-blend-multiply" />
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.03]" />
      </div>

      {/* ── Hero ──────────────────────────────────── */}
      <div className="relative pt-20 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          
          {/* Banner Logo Section */}
          <div className="relative w-full max-w-3xl mx-auto mb-12 group">
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-100 via-teal-100 to-emerald-100 rounded-[2.5rem] blur-xl opacity-60 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
            <div className="relative bg-white/40 backdrop-blur-md border border-white/60 p-4 sm:p-8 rounded-[2rem] shadow-2xl overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-200/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
              <img 
                src="/logo.png" 
                alt="Proti-Lipi Logo Banner" 
                className="relative w-full h-auto max-h-48 object-contain drop-shadow-xl" 
                onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-emerald-50/80 border border-emerald-100/50 text-emerald-700 text-sm font-bold tracking-wide backdrop-blur-md mb-6 shadow-sm">
            <Edit3 className="w-4 h-4" />
            {simpleMode ? 'বাঙালি লেখকদের ডিজিটাল প্ল্যাটফর্ম' : 'The Digital Canvas for Bengali Authors'}
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 leading-tight mb-6 tracking-tight">
            {simpleMode
              ? <span className="bengali-font">আপনার সাহিত্য<br/>সৃষ্টির ডিজিটাল খাতা</span>
              : <>Transform Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400">Handwritten</span><br/>Stories</>
            }
          </h1>
          <p className="text-gray-500 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            {simpleMode
              ? 'ডায়েরির পাতা থেকে সরাসরি ডিজিটাল বই। কৃত্রিম বুদ্ধিমত্তার মাধ্যমে স্বয়ংক্রিয়ভাবে আপনার হাতে লেখা স্ক্যান করুন।'
              : 'Preserve the soul of your pen and paper. Effortlessly scan handwritten Bengali text into beautifully formatted digital books.'}
          </p>
          <button
            onClick={() => session ? setShowModal(true) : window.location.assign('/login')}
            className="inline-flex items-center justify-center gap-3 bg-gray-900 text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-black transition-all shadow-xl shadow-gray-900/20 hover:scale-105 active:scale-95 duration-200"
          >
            <PlusCircle className="w-6 h-6" />
            {simpleMode ? 'নতুন বই শুরু করুন' : 'Start a New Book'}
          </button>
        </div>
      </div>

      {/* ── Library Grid ──────────────────────────── */}
      {session && (
        <div className="relative max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-12">
            <h2 className="text-3xl font-black text-gray-900 flex items-center gap-4">
              {simpleMode ? 'আপনার সংগ্রহ' : 'Your Masterpieces'}
              <span className="text-base font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-xl shadow-sm">
                {books.length}
              </span>
            </h2>
            <div className="relative w-full sm:w-80 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
              <input
                type="text"
                placeholder={simpleMode ? 'বইয়ের নাম দিয়ে খুঁজুন...' : 'Search your books...'}
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-200 bg-white/50 backdrop-blur-sm text-base focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-400 transition-all font-medium text-gray-800 shadow-sm"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-6">
              <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
              <p className="text-gray-400 font-semibold text-lg">{simpleMode ? 'বই লোড হচ্ছে...' : 'Loading your library...'}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-center">
              <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center mb-8 border border-gray-100 shadow-inner">
                <BookText className="w-16 h-16 text-gray-300" />
              </div>
              <h3 className="text-3xl font-black text-gray-900 mb-4">
                {simpleMode ? 'আপনার খাতা এখন খালি' : 'Your digital notebook is empty'}
              </h3>
              <p className="text-gray-500 max-w-md mb-10 leading-relaxed text-lg">
                {simpleMode
                  ? 'আপনার প্রথম বইটি তৈরি করে লেখা শুরু করুন। স্ক্যান করে লেখাগুলোকে ডিজিটালে রূপ দিন।'
                  : 'Start your digital writing journey today. Create a book to scan your first handwritten page.'}
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-3 bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-emerald-500 transition-all shadow-lg hover:shadow-emerald-600/20"
              >
                <PlusCircle className="w-5 h-5" />
                {simpleMode ? 'প্রথম বই তৈরি করুন' : 'Create First Book'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map(book => {
                const wordCount = book.document
                  ? book.document.compiledText.trim().split(/\s+/).filter(Boolean).length
                  : 0;
                const dateStr = new Date(book.document?.updatedAt ?? book.createdAt)
                  .toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' });

                return (
                  <div
                    key={book.id}
                    className="group relative bg-white/80 backdrop-blur-xl border border-gray-100/80 rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(16,185,129,0.08)] hover:-translate-y-2 transition-all duration-300 flex flex-col overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100 rounded-full blur-3xl opacity-0 group-hover:opacity-50 transition-opacity duration-500" />
                    
                    <div className="relative flex-1">
                      <div className="flex items-center gap-2 mb-6 text-xs font-bold uppercase tracking-widest text-emerald-600">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        {dateStr}
                      </div>
                      
                      <h3 className="text-2xl font-bold text-gray-900 bengali-font leading-snug mb-5 line-clamp-2">
                        {book.title}
                      </h3>
                      
                      <div className="flex flex-wrap gap-2.5 mb-6">
                        <div className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 bg-gray-50 rounded-xl px-3.5 py-2 border border-gray-100">
                          <Camera className="w-4 h-4 text-gray-400" />
                          {book.pages.length} {simpleMode ? 'পৃষ্ঠা' : 'Scans'}
                        </div>
                        {wordCount > 0 && (
                          <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 bg-emerald-50/50 rounded-xl px-3.5 py-2 border border-emerald-100">
                            <FileText className="w-4 h-4 text-emerald-500" />
                            {wordCount} {simpleMode ? 'শব্দ' : 'Words'}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="relative flex items-center justify-between gap-2 sm:gap-3 mt-4 pt-6 border-t border-gray-100">
                      <div className="flex-1 flex gap-1.5 sm:gap-2">
                        <Link
                          href={`/editor/${book.id}?mode=read`}
                          title={simpleMode ? 'বই পড়ুন' : 'Read Book'}
                          className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 bg-emerald-600 text-white px-2 sm:px-3 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm hover:bg-emerald-700 transition-all shadow-md group-hover:shadow-lg"
                        >
                          <ScrollText className="w-4 h-4" />
                          <span className="hidden min-[380px]:inline">{simpleMode ? 'পড়ুন' : 'Read'}</span>
                        </Link>
                        <Link
                          href={`/editor/${book.id}`}
                          title={simpleMode ? 'বই সম্পাদনা করুন' : 'Edit Book'}
                          className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 bg-gray-900 text-white px-2 sm:px-3 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm hover:bg-black transition-all shadow-md group-hover:shadow-lg"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span className="hidden min-[380px]:inline">{simpleMode ? 'লিখুন' : 'Edit'}</span>
                        </Link>
                      </div>
                      <Link
                        href={`/scan?bookId=${book.id}`}
                        title={simpleMode ? 'আরও পাতা স্ক্যান করুন' : 'Add Scans'}
                        className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl border-2 border-gray-100 text-gray-500 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-all font-bold flex-shrink-0"
                      >
                        <Camera className="w-4 h-4 sm:w-5 sm:h-5" />
                      </Link>
                      <button
                        onClick={() => handleDelete(book.id)}
                        title={simpleMode ? 'মুছুন' : 'Delete Book'}
                        className="flex items-center justify-center px-4 sm:px-5 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl border-2 border-red-100 text-red-600 font-bold text-xs sm:text-sm bg-red-50 hover:bg-red-500 hover:text-white transition-all flex-shrink-0"
                      >
                        <span>{simpleMode ? 'মুছুন' : 'Delete'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {!session && !isPending && (
        <div className="py-20 text-center text-gray-500 font-semibold px-6 relative z-10 w-full animate-in fade-in slide-in-from-bottom-6 duration-700">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-8 border-4 border-emerald-50 shadow-xl mx-auto shadow-emerald-500/10">
            <User className="w-10 h-10 text-emerald-500" />
          </div>
          <h2 className="text-3xl text-gray-900 font-black mb-4">
            {simpleMode ? 'আপনার খাতা তৈরি করতে শুরু করুন' : 'Join a community of digital authors'}
          </h2>
          <p className="max-w-md mx-auto mb-10 text-lg leading-relaxed text-gray-500">
            {simpleMode 
              ? 'নিজে লিখুন। স্ক্যান করুন। পিডিএফ ও ডক ফাইল হিসাবে সংরক্ষণ করুন।' 
              : 'Sign in to safely store and organize your handwritten transcripts exactly the way you want.'}
          </p>
          <Link 
            href="/login" 
            className="inline-flex items-center gap-3 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-8 py-4 rounded-2xl border-2 border-emerald-200 font-bold text-lg shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
          >
            {simpleMode ? 'লগইন করুন' : 'Authenticate to Access Library'}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      )}

      {/* ── Create Book Modal ─────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] shadow-2xl p-10 w-full max-w-lg border border-white/20 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-100 to-teal-50 rounded-2xl flex items-center justify-center shadow-inner">
                <BookOpen className="w-8 h-8 text-emerald-600" />
              </div>
              <button 
                onClick={() => { setShowModal(false); setNewTitle(''); }} 
                className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <h3 className="text-3xl font-black text-gray-900 mb-2">
              {simpleMode ? 'নতুন বইয়ের নাম' : 'Name Your Masterpiece'}
            </h3>
            <p className="text-gray-500 text-base mb-8">
              {simpleMode ? 'বইয়ের একটি সুন্দর নাম দিন। পরে আপনি স্ক্যান করা পাতাগুলো এতে যোগ করতে পারবেন।' : 'Give your new book a glorious title. You\'ll start scanning right after.'}
            </p>
            <input
              autoFocus
              type="text"
              placeholder={simpleMode ? 'যেমন: আমার গল্পের খাতা' : 'e.g. My Anthology 2024'}
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 text-xl font-bold bengali-font focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all mb-8 shadow-sm placeholder:font-normal placeholder:text-gray-300"
            />
            <div className="flex gap-4">
              <button
                onClick={() => { setShowModal(false); setNewTitle(''); }}
                className="flex-1 py-4 rounded-2xl border-2 border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition-all"
              >
                {simpleMode ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                onClick={handleCreate}
                disabled={creating || !newTitle.trim()}
                className="flex-1 py-4 rounded-2xl bg-gray-900 text-white font-black hover:bg-black transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
              >
                {creating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Edit3 className="w-5 h-5" />}
                {simpleMode ? 'বই তৈরি করুন' : 'Create Book'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
