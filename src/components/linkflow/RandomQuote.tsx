import { useState, useEffect, useRef } from "react";
import { quotes } from "@/lib/quotes";
import { ArrowRight, Quote } from "lucide-react";
import gsap from "gsap";

export function RandomQuote() {
  const [quoteIndex, setQuoteIndex] = useState<number>(0);
  const quoteRef = useRef<HTMLDivElement>(null);

  // Initialize with a random quote
  useEffect(() => {
    setQuoteIndex(Math.floor(Math.random() * quotes.length));
  }, []);

  const handleNext = () => {
    if (!quoteRef.current) return;
    
    // Animate out
    gsap.to(quoteRef.current, {
      opacity: 0,
      y: 10,
      duration: 0.2,
      onComplete: () => {
        // Change quote
        setQuoteIndex(Math.floor(Math.random() * quotes.length));
        
        // Animate in
        gsap.to(quoteRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: "power2.out"
        });
      }
    });
  };

  if (quotes.length === 0) return null;

  return (
    <div className="sr-quote-card mb-6 flex w-full flex-col items-center justify-center gap-4 p-6 text-center md:p-9 lg:p-10">
      <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-brand-orange/35 bg-brand-orange/15 text-brand-orange">
        <Quote size={20} />
      </div>

      <div ref={quoteRef} className="relative z-10 flex min-h-[60px] w-full max-w-5xl items-center justify-center px-2">
        <h2 className="font-display text-lg font-semibold leading-relaxed tracking-tight text-white md:text-2xl">
          &ldquo;{quotes[quoteIndex]}&rdquo;
        </h2>
      </div>

      <button
        type="button"
        onClick={handleNext}
        className="relative z-10 flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-xs font-semibold text-white transition-all hover:border-brand-blue hover:bg-brand-blue"
      >
        <span>Next Quote</span>
        <ArrowRight size={14} />
      </button>
    </div>
  );
}
