'use client';

import { Delete } from 'lucide-react';

interface Props {
  onKeyPress: (char: string) => void;
  onBackspace: () => void;
  onSpace: () => void;
  onClose: () => void;
}

const LAYOUT = [
  ['অ', 'আ', 'ই', 'ঈ', 'উ', 'ঊ', 'ঋ', 'এ', 'ঐ', 'ও', 'ঔ'],
  ['ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ', 'জ', 'ঝ', 'ঞ'],
  ['ট', 'ঠ', 'ড', 'ঢ', 'ণ', 'ত', 'থ', 'দ', 'ধ', 'ন'],
  ['প', 'ফ', 'ব', 'ভ', 'ম', 'য', 'র', 'ল', 'শ', 'ষ'],
  ['স', 'হ', 'ড়', 'ঢ়', 'য়', 'ৎ', 'ং', 'ঃ', 'ঁ', '্'],
  ['া', 'ি', 'ী', 'ু', 'ূ', 'ৃ', 'ে', 'ৈ', 'ো', 'ৌ'],
  ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', '।']
];

export default function BengaliKeyboard({ onKeyPress, onBackspace, onSpace, onClose }: Props) {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-[#f8fafc]/95 backdrop-blur-3xl border border-gray-200 p-3 sm:p-4 rounded-3xl shadow-[0_10px_40px_rgb(0,0,0,0.15)] z-50 animate-in slide-in-from-bottom-5 duration-300 w-full max-w-[850px] mx-auto">
      <div className="relative w-full">
        {/* Close Button on Top Right of the Widget */}
        <button
          onClick={onClose}
          className="absolute -top-10 right-2 bg-gray-900 text-white px-3 py-1.5 rounded-t-xl text-xs font-bold shadow-md hover:bg-black transition-all"
        >
          বন্ধ করুন ↓
        </button>

        <div className="flex flex-col gap-1 items-center w-full">
          {LAYOUT.map((row, i) => (
            <div key={i} className="flex justify-center gap-1 w-full max-w-full">
              {row.map(char => (
                <button
                  key={char}
                  onClick={() => onKeyPress(char)}
                  className="w-8 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 flex-shrink-0 flex items-center justify-center bg-white rounded-lg shadow-sm border border-gray-200 border-b-2 border-b-gray-300 text-base sm:text-lg font-medium text-gray-800 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 transition-all bengali-font active:bg-emerald-100 active:border-b-0 active:translate-y-[2px]"
                >
                  {char}
                </button>
              ))}
              
              {/* Backspace on the first row */}
              {i === 0 && (
                <button
                  onClick={onBackspace}
                  className="w-12 sm:w-16 h-9 sm:h-10 lg:h-11 ml-2 flex items-center justify-center bg-gray-200/80 rounded-lg shadow-sm border border-gray-300 border-b-2 border-b-gray-400 text-gray-700 hover:bg-red-100 hover:border-red-300 hover:text-red-700 transition-all active:bg-red-200 active:border-b-0 active:translate-y-[2px]"
                >
                  <Delete className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              )}
            </div>
          ))}
          
          <div className="flex justify-center gap-2 mt-1 w-full">
            <button
              onClick={onSpace}
              className="flex-1 max-w-[300px] h-9 sm:h-10 lg:h-11 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-200 border-b-2 border-b-gray-300 text-gray-500 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 transition-all active:bg-emerald-100 active:border-b-0 active:translate-y-[2px]"
            >
              <span className="font-bold text-gray-400 text-[10px] sm:text-xs tracking-widest uppercase">Space</span>
            </button>
            <button
              onClick={() => onKeyPress('\n')}
              className="w-20 sm:w-28 h-9 sm:h-10 lg:h-11 flex items-center justify-center bg-gray-200/80 rounded-xl shadow-sm border border-gray-300 border-b-2 border-b-gray-400 text-gray-700 hover:bg-gray-300 hover:border-gray-400 transition-all active:bg-gray-300 active:border-b-0 active:translate-y-[2px] font-bold text-xs"
            >
              Enter ↵
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
