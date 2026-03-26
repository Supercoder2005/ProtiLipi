import MultiPageScanner from "@/app/components/Scanner/MultiPageScanner";
import { Suspense } from "react";

export default function ScanPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen text-gray-400">লোড হচ্ছে...</div>}>
      <MultiPageScanner />
    </Suspense>
  );
}
