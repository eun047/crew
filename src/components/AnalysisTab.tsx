import { useState, useEffect } from "react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceArea
} from "recharts";
import { RefreshCcw, CheckCircle2, AlertTriangle, AlertCircle, Info } from "lucide-react";
import { VideoSample } from "../types";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { diagnoseVideo, getRandomVideo } from "../lib/api";

export default function AnalysisTab() {
  const [currentVideo, setCurrentVideo] = useState<VideoSample | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<null | {
    grade: "success" | "good" | "warning" | "danger";
    label: string;
    guide: string;
    retention: number;
    insight: string;
    strategy: string;
  }>(null);

  const fetchRandomVideo = async () => {
    try {
      const data = await getRandomVideo();
      setCurrentVideo(data);
      setDiagnosisResult(null);
    } catch (err) {
      console.error("Failed to fetch random video", err);
    }
  };

  useEffect(() => {
    fetchRandomVideo();
  }, []);

  const refreshVideo = () => {
    fetchRandomVideo();
  };

  const diagnose = async () => {
    if (!currentVideo) return;
    setIsDiagnosing(true);
    
    try {
      const retentionAt3s = currentVideo.data.find(d => d.time === 3)?.retention || 0;
      const data = await diagnoseVideo({
        retention3s: retentionAt3s,
        title: currentVideo.title,
      });
      
      setDiagnosisResult({
        ...data,
        retention: retentionAt3s,
        insight: data.insight ?? data.guide,
        strategy: data.strategy ?? "초반 3초 안에 핵심 장면과 키워드를 더 명확하게 배치해 시청자의 기대와 실제 콘텐츠를 빠르게 연결하세요.",
      });
    } catch (err) {
      console.error("Diagnosis failed", err);
    } finally {
      setIsDiagnosing(false);
    }
  };

  if (!currentVideo) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <RefreshCcw className="animate-spin mx-auto text-brand mb-4" size={32} />
        <p className="text-gray-500">데이터를 불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-6xl">
      {/* Section A: Analytics Graph */}
      <section className="bg-dark-card border border-dark-border rounded-2xl p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-32 h-20 rounded-lg overflow-hidden bg-zinc-800 shrink-0">
              <img 
                src={currentVideo.thumbnail} 
                alt={currentVideo.title} 
                className="w-full h-full object-cover opacity-60"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 bg-black/40 rounded-full flex items-center justify-center">
                  <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-brand border-b-[6px] border-b-transparent ml-1" />
                </div>
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold">{currentVideo.title}</h2>
              <p className="text-sm text-gray-500">시간대별 시청 유지율 분석</p>
            </div>
          </div>
          <button 
            onClick={refreshVideo}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-sm font-medium rounded-full transition-colors"
          >
            <RefreshCcw size={16} />
            새로고침
          </button>
        </div>

        <div className="h-[300px] w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={currentVideo.data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E1E1E" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="#4B5563" 
                fontSize={12} 
                tickFormatter={(val) => `${val}s`}
              />
              <YAxis 
                stroke="#4B5563" 
                fontSize={12} 
                domain={[0, 100]}
                tickFormatter={(val) => `${val}%`}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: "#111", border: "1px solid #1E1E1E", borderRadius: "8px" }}
                itemStyle={{ color: "#C6F135" }}
                labelFormatter={(val) => `시간: ${val}초`}
              />
              {/* @ts-ignore - Recharts v3 type workaround for ReferenceArea */}
              <ReferenceArea x1={0} x2={3} fill="#FF4D4D" fillOpacity={0.1} stroke="#FF4D4D" strokeOpacity={0.2} />
              <Line 
                type="monotone" 
                dataKey="retention" 
                stroke="#C6F135" 
                strokeWidth={3} 
                dot={{ r: 4, fill: "#C6F135", stroke: "#0D0D0D", strokeWidth: 2 }}
                activeDot={{ r: 6, fill: "#C6F135" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-2 text-xs text-danger uppercase font-mono tracking-widest bg-danger/10 px-3 py-1 rounded w-fit">
          <div className="w-2 h-2 bg-danger rounded-full animate-pulse" />
          Critical Hook Zone (0-3s)
        </div>
      </section>

      {/* Section B: Diagnosis Result */}
      <section className="space-y-6">
        <button 
          onClick={diagnose}
          disabled={isDiagnosing}
          className={cn(
            "w-full py-5 rounded-2xl text-lg font-bold transition-all duration-300 flex items-center justify-center gap-3",
            isDiagnosing 
              ? "bg-zinc-800 text-gray-500 cursor-not-allowed" 
              : "bg-brand text-dark-bg hover:scale-[1.01] active:scale-[0.99] glow-brand"
          )}
        >
          {isDiagnosing ? (
            <>
              <RefreshCcw size={20} className="animate-spin" />
              데이터 분석 중...
            </>
          ) : (
            "진단하기"
          )}
        </button>

        <AnimatePresence mode="wait">
          {diagnosisResult && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-dark-card border border-dark-border rounded-2xl p-8"
            >
              <div className="flex items-start gap-4">
                <div className={cn(
                  "p-3 rounded-2xl shrink-0",
                  diagnosisResult.grade === "success" && "bg-success/20 text-success",
                  diagnosisResult.grade === "good" && "bg-yellow-500/20 text-yellow-500",
                  diagnosisResult.grade === "warning" && "bg-orange-500/20 text-orange-500",
                  diagnosisResult.grade === "danger" && "bg-danger/20 text-danger"
                )}>
                  {diagnosisResult.grade === "success" && <CheckCircle2 size={32} />}
                  {diagnosisResult.grade === "good" && <AlertTriangle size={32} />}
                  {diagnosisResult.grade === "warning" && <AlertCircle size={32} />}
                  {diagnosisResult.grade === "danger" && <AlertCircle size={32} />}
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={cn(
                      "px-4 py-1.5 rounded-full text-sm font-bold",
                      diagnosisResult.grade === "success" && "bg-success text-white",
                      diagnosisResult.grade === "good" && "bg-yellow-500 text-white",
                      diagnosisResult.grade === "warning" && "bg-orange-500 text-white",
                      diagnosisResult.grade === "danger" && "bg-danger text-white"
                    )}>
                      {diagnosisResult.label}
                    </span>
                    <span className="text-2xl font-black text-white">
                      3초 시청 유지율 {diagnosisResult.retention}%
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-gray-200">개선 가이드</h3>
                    <p className="text-gray-400 leading-relaxed">
                      {diagnosisResult.guide}
                    </p>
                  </div>

                  <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-zinc-900/50 p-4 rounded-xl border border-white/5 space-y-2">
                      <div className="flex items-center gap-2 text-brand">
                        <Info size={16} />
                        <span className="text-xs font-bold uppercase tracking-wider">주요 인사이트</span>
                      </div>
                      <p className="text-sm text-gray-400 leading-relaxed">
                        {diagnosisResult.insight}
                      </p>
                    </div>
                    <div className="bg-zinc-900/50 p-4 rounded-xl border border-white/5 space-y-2">
                      <div className="flex items-center gap-2 text-brand">
                        <Info size={16} />
                        <span className="text-xs font-bold uppercase tracking-wider">추천 전략</span>
                      </div>
                      <p className="text-sm text-gray-400 leading-relaxed">
                        {diagnosisResult.strategy}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
