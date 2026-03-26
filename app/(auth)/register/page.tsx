'use client';

import { useState } from 'react';
import { signUp } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { Loader2, Mail, Lock, User, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useSimpleMode } from '../../components/UI/SimpleModeContext';

export default function RegisterPage() {
  const router = useRouter();
  const { simpleMode } = useSimpleMode();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const { error } = await signUp.email({ email, password, name });
      if (error) {
        setError(error.message || (simpleMode ? "নিবন্ধন ব্যর্থ হয়েছে।" : "Registration failed. Try again."));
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

  return (
    <div className="min-h-screen bg-[#fafafc] flex flex-col justify-center relative overflow-hidden px-6 py-12 lg:px-8">
      
      {/* Background Decorators */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-300 rounded-full mix-blend-multiply filter blur-[120px] opacity-40 animate-blob" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-300 rounded-full mix-blend-multiply filter blur-[120px] opacity-40 animate-blob animation-delay-2000" />
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center mb-6">
          <img src="/logo.png" className="w-16 h-16 drop-shadow-md" alt="Logo" />
        </div>
        <h2 className="text-center text-3xl font-black tracking-tight text-gray-900 bengali-font">
          {simpleMode ? 'নতুন লেখক একাউন্ট' : 'Join Proti-Lipi'}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-500 font-semibold mb-8">
          {simpleMode ? 'ইতিমধ্যে একাউন্ট আছে? ' : 'Already have an account? '}
          <Link href="/login" className="text-emerald-600 hover:text-emerald-500 transition-colors">
            {simpleMode ? 'প্রবেশ করুন' : 'Sign in here'}
          </Link>
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 w-full animate-in fade-in slide-in-from-bottom-4 duration-500 group">
        <div className="bg-white/70 backdrop-blur-xl border border-white p-8 sm:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] sm:rounded-[2rem] transition-all relative overflow-hidden">
          
          <form className="space-y-5" onSubmit={handleRegister}>
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 font-semibold flex items-start gap-2">
                <span className="mt-0.5">⚠️</span> {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5 ml-1">
                {simpleMode ? 'আপনার নাম' : 'Full Name'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-300 sm:text-sm font-medium transition-all bg-white/50 focus:bg-white"
                  placeholder="e.g. Rabindranath Tagore"
                />
              </div>
            </div>
            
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
                {simpleMode ? 'পাসওয়ার্ড' : 'Password (min 8 chars)'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-300 sm:text-sm font-medium transition-all bg-white/50 focus:bg-white"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-3.5 px-4 mt-6 border border-transparent rounded-xl shadow-[0_4px_14px_0_rgb(16,185,129,0.39)] text-sm font-black text-white bg-emerald-600 hover:bg-emerald-500 hover:shadow-[0_6px_20px_rgba(16,185,129,0.23)] transition-all disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  {simpleMode ? 'একাউন্ট তৈরি করুন' : 'Create Account'}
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
