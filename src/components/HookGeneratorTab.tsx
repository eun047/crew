import { useState } from "react";
import { Copy, Sparkles, Wand2, Check } from "lucide-react";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { AIHookResponse } from "../types";

const GENRES = ["브이로그", "챌린지", "정보전달", "리뷰", "엔터테인먼트"];

export default function HookGeneratorTab() {
  const [genre, setGenre] = useState(GENRES[0]);
  const [keyword, setKeyword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AIHookResponse | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const generate = async () => {
    if (!keyword.trim()) return;
    
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/hooks/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          genre,
          keyword
        })
      });

      if (!response.ok) throw new Error("API request failed");

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error(error);
      // Backend handles fallback, but we can have a client-side one too if needed
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-5xl">
      {/* Section A: Selection */}
      <section className="bg-dark-card border border-dark-border rounded-2xl p-6 md:p-8 space-y-8">
        <div className="space-y-4">
          <label className="text-xs font-bold uppercase tracking-widest text-brand block">
            컨텐츠 장르 선택
          </label>
          <div className="flex flex-wrap gap-2">
            {GENRES.map((g) => (
              <button
                key={g}
                onClick={() => setGenre(g)}
                className={cn(
                  "px-6 py-2.5 rounded-full text-sm font-medium border transition-all",
                  genre === g 
                    ? "bg-brand text-dark-bg border-brand shadow-[0_0_15px_rgba(198,241,53,0.3)]" 
                    : "bg-zinc-900 border-dark-border text-gray-400 hover:border-gray-600"
                )}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <label className="text-xs font-bold uppercase tracking-widest text-brand block">
            주제 키워드 입력
          </label>
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="예: 아이폰 리뷰, 성수동 브이로그, 파스타 레시피 등"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="flex-1 bg-zinc-900 border border-dark-border rounded-xl px-5 py-4 focus:border-brand focus:ring-1 focus:ring-brand outline-none transition-all placeholder:text-gray-600"
            />
            <button
              onClick={generate}
              disabled={isLoading || !keyword.trim()}
              className="px-8 py-4 bg-brand text-dark-bg font-bold rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:bg-zinc-800 disabled:text-zinc-600 disabled:scale-100 flex items-center justify-center gap-2"
            >
              <Wand2 size={20} />
              생성하기
            </button>
          </div>
        </div>
      </section>

      {/* Section B & C: Loading / Result */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20 space-y-6"
          >
            <div className="relative">
              <div className="w-16 h-16 border-4 border-brand/20 rounded-full" />
              <div className="absolute inset-0 w-16 h-16 border-4 border-brand border-t-transparent rounded-full animate-spin" />
              <Sparkles className="absolute inset-0 m-auto text-brand animate-pulse" size={24} />
            </div>
            <p className="text-xl font-medium text-gray-300 animate-pulse">
              AI 카피라이터가 기획 중입니다...
            </p>
          </motion.div>
        ) : result ? (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {/* Column 1: Hooks */}
            <div className="space-y-4">
              <h3 className="text-brand font-bold flex items-center gap-2">
                <span className="w-6 h-6 bg-brand text-dark-bg rounded text-xs flex items-center justify-center">01</span>
                후킹 문구
              </h3>
              <div className="space-y-3">
                {result.hooks.map((hook, i) => (
                  <div key={i} className="group bg-dark-card border border-dark-border p-4 rounded-xl flex items-start justify-between gap-3 hover:border-brand/40 transition-colors">
                    <p className="text-sm leading-relaxed text-gray-200">{hook}</p>
                    <button 
                      onClick={() => copyToClipboard(hook, `hook-${i}`)}
                      className="shrink-0 p-2 text-gray-500 hover:text-brand transition-colors"
                    >
                      {copiedId === `hook-${i}` ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Titles */}
            <div className="space-y-4">
              <h3 className="text-brand font-bold flex items-center gap-2">
                <span className="w-6 h-6 bg-brand text-dark-bg rounded text-xs flex items-center justify-center">02</span>
                추천 제목
              </h3>
              <div className="space-y-3">
                {result.titles.map((title, i) => (
                  <div key={i} className="group bg-dark-card border border-dark-border p-4 rounded-xl flex items-start justify-between gap-3 hover:border-brand/40 transition-colors">
                    <p className="text-sm font-bold text-gray-200">{title}</p>
                    <button 
                      onClick={() => copyToClipboard(title, `title-${i}`)}
                      className="shrink-0 p-2 text-gray-500 hover:text-brand transition-colors"
                    >
                      {copiedId === `title-${i}` ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: Hashtags */}
            <div className="space-y-4">
              <h3 className="text-brand font-bold flex items-center gap-2">
                <span className="w-6 h-6 bg-brand text-dark-bg rounded text-xs flex items-center justify-center">03</span>
                추천 해시태그
              </h3>
              <div className="bg-dark-card border border-dark-border p-5 rounded-xl space-y-4">
                <div className="flex flex-wrap gap-2">
                  {result.hashtags.map((tag, i) => (
                    <span key={i} className="px-3 py-1 bg-zinc-900 text-brand text-xs rounded-full border border-dark-border">
                      {tag}
                    </span>
                  ))}
                </div>
                <button 
                  onClick={() => copyToClipboard(result.hashtags.join(" "), "tags")}
                  className="w-full py-2 bg-zinc-800 text-sm rounded-lg hover:bg-zinc-700 flex items-center justify-center gap-2 transition-colors"
                >
                  {copiedId === "tags" ? <Check size={14} /> : <Copy size={14} />}
                  전체 복사
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
