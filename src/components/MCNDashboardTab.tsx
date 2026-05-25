import { useState, useEffect } from "react";
import * as Icons from "lucide-react";
import { Users, Target, ShieldCheck, ShieldAlert, Instagram, Youtube, Loader2 } from "lucide-react";
import { Creator, AdCampaign } from "../types";
import { cn } from "../lib/utils";
import { motion } from "motion/react";

export default function MCNDashboardTab() {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [ads, setAds] = useState<AdCampaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCreatorId, setSelectedCreatorId] = useState<number | null>(null);
  const [matchResult, setMatchResult] = useState<{ matchedAds: AdCampaign[], unmatchedAds: AdCampaign[] } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/creators").then(res => res.json()),
      fetch("/api/ads").then(res => res.json())
    ]).then(([creatorsData, adsData]) => {
      setCreators(creatorsData);
      setAds(adsData);
      setIsLoading(false);
    }).catch(err => {
      console.error("Failed to fetch dashboard data", err);
      setIsLoading(false);
    });
  }, []);

  const handleMatch = async (creatorId: any) => {
    setSelectedCreatorId(creatorId);
    try {
      const res = await fetch("/api/ads/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creatorId })
      });
      const data = await res.json();
      setMatchResult({
        matchedAds: data.matchedAds,
        unmatchedAds: data.unmatchedAds
      });
    } catch (err) {
      console.error("Match failed", err);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Loader2 className="animate-spin mx-auto text-brand mb-4" size={32} />
        <p className="text-gray-500">대시보드 데이터를 불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">MCN Performance Dashboard</h2>
          <p className="text-gray-500">소속 크리에이터 성과 분석 및 광고 자동 매칭</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-dark-card border border-dark-border px-6 py-3 rounded-2xl flex items-center gap-4">
            <div className="text-right">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest">Total Creators</p>
              <p className="text-xl font-mono font-bold leading-none">{creators.length}</p>
            </div>
            <Users className="text-brand" size={24} />
          </div>
          <div className="bg-dark-card border border-dark-border px-6 py-3 rounded-2xl flex items-center gap-4">
            <div className="text-right">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest">Active Ads</p>
              <p className="text-xl font-mono font-bold leading-none">{ads.length}</p>
            </div>
            <Target className="text-orange-500" size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Creator Cards */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">크리에이터 관리</h3>
          </div>
          <div className="grid gap-4">
            {creators.map((creator: any, i) => (
              <motion.div 
                key={creator.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => handleMatch(creator.id)}
                className={cn(
                  "bg-dark-card border p-5 rounded-2xl transition-all group cursor-pointer",
                  selectedCreatorId === creator.id ? "border-brand shadow-[0_0_20px_rgba(198,241,53,0.1)]" : "border-dark-border hover:border-brand/30"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-12 h-12 rounded-full overflow-hidden flex items-center justify-center border border-white/10 transition-all duration-300 shrink-0",
                      selectedCreatorId === creator.id ? "ring-2 ring-brand" : ""
                    )}>
                      {creator.avatar ? (
                        <img 
                          src={creator.avatar} 
                          alt={creator.name} 
                          className="w-full h-full object-cover" 
                        />
                      ) : (
                        <Icons.User size={20} className="text-gray-400" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold">{creator.name}</h4>
                        <span className="px-2 py-0.5 bg-zinc-900 border border-dark-border text-[10px] rounded uppercase font-bold text-gray-500">
                          {creator.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                        <span className="flex items-center gap-1"><Users size={12} /> {creator.subscribers.toLocaleString()}명</span>
                        <span className="w-1 h-1 bg-zinc-700 rounded-full" />
                        <span className={cn(
                          "font-bold",
                          creator.retention > 80 ? "text-success" : "text-gray-400"
                        )}>
                          평균 유지율 {creator.retention}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2 bg-zinc-900 border border-dark-border rounded-lg text-gray-500 hover:text-white">
                      <Instagram size={16} />
                    </button>
                    <button className="p-2 bg-zinc-900 border border-dark-border rounded-lg text-gray-500 hover:text-white">
                      <Youtube size={16} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Right: Ad Matching */}
        <section className="lg:col-span-5 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">광고 캠페인 매칭</h3>
          <div className="space-y-4">
            {ads.map((ad: any, i) => {
              const isMatched = matchResult?.matchedAds.some(m => m.id === ad.id);
              const isUnmatched = matchResult?.unmatchedAds.some(u => u.id === ad.id);
              
              return (
                <motion.div 
                  key={ad.id} 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={cn(
                    "bg-dark-card border border-dark-border rounded-2xl overflow-hidden transition-all",
                    isMatched && "border-success/30",
                    isUnmatched && "border-danger/30 opacity-60"
                  )}
                >
                  <div className="p-5 border-b border-dark-border/50 bg-zinc-900/30 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{ad.category} 브랜드</p>
                      <h4 className="font-bold text-lg">{ad.brand}</h4>
                    </div>
                    <div className="bg-zinc-800 px-3 py-1 rounded text-xs font-mono">
                      Req: {ad.minRetention}%+
                    </div>
                  </div>
                  <div className="p-5 flex flex-col gap-4">
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>예산: {ad.budget}</span>
                    </div>
                    
                    {matchResult ? (
                      isMatched ? (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-success/20 text-success rounded-full flex items-center justify-center">
                              <ShieldCheck size={18} />
                            </div>
                            <span className="text-sm font-bold">매칭 가능</span>
                          </div>
                          <span className="px-3 py-1 bg-success text-white text-[10px] font-bold rounded-full uppercase">
                            매칭 완료
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-danger/20 text-danger rounded-full flex items-center justify-center">
                              <ShieldAlert size={18} />
                            </div>
                            <span className="text-sm font-bold text-gray-500">조건 미달</span>
                          </div>
                          <span className="px-3 py-1 bg-danger text-white text-[10px] font-bold rounded-full uppercase">
                            보류
                          </span>
                        </div>
                      )
                    ) : (
                      <div className="text-center py-2 text-xs text-gray-600 italic">
                        크리에이터를 선택하여 매칭 확인
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
