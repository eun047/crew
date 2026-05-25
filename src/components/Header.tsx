import { Search, Building2 } from "lucide-react";
import { cn } from "../lib/utils";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onToggleMCN: () => void;
}

export default function Header({ activeTab, setActiveTab, onToggleMCN }: HeaderProps) {
  const tabs = [
    { id: "analysis", label: "홈" },
    { id: "hook", label: "Hook 생성" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-dark-border bg-dark-bg/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center">
              <span className="text-dark-bg font-bold text-xl">C</span>
            </div>
            <span className="text-2xl font-bold tracking-tighter">CREW</span>
          </div>

          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
                    activeTab === tab.id
                      ? "bg-brand text-dark-bg"
                      : "text-gray-400 hover:text-white"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
            
            <button
              onClick={onToggleMCN}
              className="flex items-center gap-2 px-4 py-2 bg-dark-card border border-dark-border text-sm font-medium rounded-full hover:border-brand hover:text-brand transition-all"
            >
              <Building2 size={16} />
              <span className="hidden sm:inline">기업용 전환</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
