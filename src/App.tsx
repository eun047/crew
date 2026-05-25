/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import Header from "./components/Header";
import AnalysisTab from "./components/AnalysisTab";
import HookGeneratorTab from "./components/HookGeneratorTab";
import MCNDashboardTab from "./components/MCNDashboardTab";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState("analysis");

  // Auto-redirect to MCN if switching corporate mode (simplified)
  const handleToggleMCN = () => {
    setActiveTab("mcn");
  };

  return (
    <div className="min-h-screen bg-dark-bg text-white">
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onToggleMCN={handleToggleMCN}
      />

      <main>
        <AnimatePresence mode="wait">
          {activeTab === "analysis" && (
            <motion.div
              key="analysis"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AnalysisTab />
            </motion.div>
          )}

          {activeTab === "hook" && (
            <motion.div
              key="hook"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <HookGeneratorTab />
            </motion.div>
          )}

          {activeTab === "mcn" && (
            <motion.div
              key="mcn"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <MCNDashboardTab />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-dark-border py-8 mt-20">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-brand rounded-sm flex items-center justify-center">
              <span className="text-dark-bg font-bold text-xs">C</span>
            </div>
            <span className="text-sm font-bold tracking-tighter opacity-50">© 2026 CREW Platform</span>
          </div>
          <div className="flex gap-6 text-xs text-gray-500 font-medium">
            <a href="#" className="hover:text-brand transition-colors">서비스 소개</a>
            <a href="#" className="hover:text-brand transition-colors">이용약관</a>
            <a href="#" className="hover:text-brand transition-colors">개인정보처리방침</a>
            <a href="#" className="hover:text-brand transition-colors">문의하기</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
