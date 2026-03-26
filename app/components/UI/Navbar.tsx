'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSimpleMode } from './SimpleModeContext';
import { LayoutDashboard, ScanLine, Type, LogOut, User } from 'lucide-react';
import { useSession, signOut } from '@/lib/auth-client';

export default function Navbar() {
  const { simpleMode, toggleSimpleMode } = useSimpleMode();
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const isActive = (path: string) => pathname === path;

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <nav className="bg-white/80 backdrop-blur-xl sticky top-0 z-50 border-b border-gray-100/80 shadow-sm shadow-gray-100/50">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <img
              src="/logo.png"
              className="w-10 h-10 object-contain drop-shadow-sm"
              alt="Proti-Lipi Logo"
              onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          <div>
            <div className="font-black text-xl text-gray-900 leading-none">Proti-Lipi</div>
            <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">
              {simpleMode ? 'বাংলা লেখার সহায়ক' : 'Bengali Writing Platform'}
            </div>
          </div>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-2">
          <Link
            href="/"
            title={simpleMode ? 'আমার বইসমূহ' : 'Library'}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 hover:-translate-y-0.5 rounded-xl text-sm font-semibold transition-all ${
              isActive('/') ? 'bg-emerald-50 text-emerald-700 shadow-inner' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">{simpleMode ? 'লাইব্রেরি' : 'Library'}</span>
          </Link>

          <Link
            href="/scan"
            title={simpleMode ? 'নতুন স্ক্যান' : 'New Scan'}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 hover:-translate-y-0.5 rounded-xl text-sm font-semibold transition-all ${
              isActive('/scan') ? 'bg-emerald-50 text-emerald-700 shadow-inner' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            <ScanLine className="w-4 h-4 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">{simpleMode ? 'নতুন স্ক্যান' : 'New Scan'}</span>
          </Link>

          <div className="w-px h-6 bg-gray-200 mx-1" />

          {/* Simple Mode Toggle */}
          <button
            onClick={toggleSimpleMode}
            title={simpleMode ? 'Normal Mode' : 'সহজ মোড (Simple Mode)'}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
              simpleMode
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
                : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-emerald-300 hover:text-emerald-600'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{simpleMode ? 'সহজ মোড ✓' : 'সহজ মোড'}</span>
          </button>

          {!isPending && (
            <>
              <div className="w-px h-6 bg-gray-200 mx-1" />
              {session ? (
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                    {session.user.image ? (
                      <img src={session.user.image} alt={session.user.name} className="w-6 h-6 rounded-full" />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs">
                        {session.user.name.charAt(0)}
                      </div>
                    )}
                    <span className="text-sm font-bold text-gray-700">{session.user.name.split(' ')[0]}</span>
                  </div>
                  <button
                    onClick={handleSignOut}
                    title="Sign Out"
                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center gap-2 px-4 py-2 bg-gray-900 hover:bg-emerald-600 text-white rounded-xl text-sm font-bold shadow-md transition-all sm:ml-2"
                >
                  <User className="w-4 h-4" />
                  <span>{simpleMode ? 'প্রবেশ করুন' : 'Sign In'}</span>
                </Link>
              )}
            </>
          )}

        </div>
      </div>
    </nav>
  );
}
