'use client';

import { useState } from 'react';
import { signIn } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { Loader2, Mail, Lock, ArrowRight, Github } from 'lucide-react';
import Link from 'next/link';
import { useSimpleMode } from '../../components/UI/SimpleModeContext';

export default function LoginPage() {
  const router = useRouter();
  const { simpleMode } = useSimpleMode();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const { error } = await signIn.email({ email, password });
      if (error) {
        setError(error.message || (simpleMode ? "ত্রুটি ঘটেছে। আবার চেষ্টা করুন।" : "Authentication failed. Try again."));
      } else {
        router.push('/');
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setSocialLoading(true);
    try {
      await signIn.social({ provider: 'google', callbackURL: '/' });
    } catch (err) {
      setError("Google Login failed.");
      setSocialLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafc] flex flex-col justify-center relative overflow-hidden px-6 py-12 lg:px-8">
      
      {/* Background Decorators */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-300 rounded-full mix-blend-multiply filter blur-[120px] opacity-40 animate-blob" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-300 rounded-full mix-blend-multiply filter blur-[120px] opacity-40 animate-blob animation-delay-2000" />
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center mb-6">
          <img src="/logo.png" className="w-16 h-16 drop-shadow-md" alt="Logo" />
        </div>
        <h2 className="text-center text-3xl font-black tracking-tight text-gray-900 bengali-font">
          {simpleMode ? 'আপনার একাউন্টে প্রবেশ করুন' : 'Sign in to your account'}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-500 font-semibold mb-8">
          {simpleMode ? 'অথবা ' : 'Or '}
          <Link href="/register" className="text-emerald-600 hover:text-emerald-500 transition-colors">
            {simpleMode ? 'নতুন একাউন্ট খুলুন' : 'register a new author profile'}
          </Link>
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 w-full animate-in fade-in slide-in-from-bottom-4 duration-500 group">
        <div className="bg-white/70 backdrop-blur-xl border border-white p-8 sm:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] sm:rounded-[2rem] transition-all hover:shadow-[0_8px_30px_rgb(16,185,129,0.06)] relative overflow-hidden">
          
          {/* Subtle Inner Glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

          <button
            onClick={handleGoogleSignIn}
            disabled={socialLoading || loading}
            className="w-full flex justify-center items-center gap-3 py-3.5 px-4 rounded-xl border-2 border-gray-100 bg-white text-gray-700 font-bold hover:bg-gray-50 hover:border-gray-200 hover:-translate-y-0.5 transition-all focus:outline-none focus:ring-4 focus:ring-emerald-500/10 shadow-sm"
          >
            {socialLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
            )}
            {simpleMode ? 'গুগল দিয়ে প্রবেশ করুন' : 'Continue with Google'}
          </button>

          <div className="mt-8 flex items-center">
            <div className="flex-grow border-t border-gray-100"></div>
            <span className="flex-shrink-0 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
              {simpleMode ? 'অথবা ইমেইল' : 'Or email'}
            </span>
            <div className="flex-grow border-t border-gray-100"></div>
          </div>

          <form className="space-y-5 mt-8" onSubmit={handleEmailSignIn}>
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 font-semibold flex items-start gap-2 animate-in slide-in-from-top-2">
                <span className="mt-0.5">⚠️</span> {error}
              </div>
            )}
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5 ml-1">
                {simpleMode ? 'ইমেইল অ্যাড্রেস' : 'Email Address'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-300 sm:text-sm font-medium transition-all bg-white/50 focus:bg-white"
                  placeholder="author@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5 ml-1">
                {simpleMode ? 'পাসওয়ার্ড' : 'Password'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-300 sm:text-sm font-medium transition-all bg-white/50 focus:bg-white"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || socialLoading}
              className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl shadow-[0_4px_14px_0_rgb(16,185,129,0.39)] text-sm font-black text-white bg-emerald-600 hover:bg-emerald-500 hover:shadow-[0_6px_20px_rgba(16,185,129,0.23)] hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-emerald-500/30 transition-all disabled:opacity-50 disabled:hover:translate-y-0 disabled:shadow-none"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  {simpleMode ? 'প্রবেশ করুন' : 'Sign In'}
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
