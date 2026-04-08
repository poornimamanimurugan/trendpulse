import React from 'react';
import { TrendingTopic } from '../types';
import { TrendingUp, RefreshCcw, Hash, Clock, Plus } from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarProps {
  trends: TrendingTopic[];
  selectedTrendId?: string;
  onSelectTrend: (trend: TrendingTopic) => void;
  onSelectCustom: () => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  trends, 
  selectedTrendId, 
  onSelectTrend, 
  onSelectCustom,
  onRefresh,
  isLoading 
}) => {
  return (
    <div className="w-80 h-screen border-r border-zinc-800 bg-zinc-950 flex flex-col overflow-hidden">
      <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-purple-500" />
          <h1 className="font-mono text-sm font-bold tracking-tighter uppercase text-zinc-100">
            TrendPulse
          </h1>
        </div>
        <button 
          onClick={onRefresh}
          disabled={isLoading}
          className="p-2 hover:bg-zinc-900 rounded-md transition-colors disabled:opacity-50"
        >
          <RefreshCcw className={`w-4 h-4 text-zinc-400 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="p-4">
        <button
          onClick={onSelectCustom}
          className="w-full py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-500/20"
        >
          <Plus className="w-4 h-4" />
          Custom Post
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        <div className="px-2 mb-4">
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
            Live Trends
          </span>
        </div>
        
        {isLoading && trends.length === 0 ? (
          <div className="space-y-4 p-2">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-20 bg-zinc-900/50 animate-pulse rounded-lg" />
            ))}
          </div>
        ) : (
          trends.map((trend) => (
            <motion.button
              key={trend.id}
              onClick={() => onSelectTrend(trend)}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`w-full text-left p-4 rounded-lg border transition-all group ${
                selectedTrendId === trend.id 
                  ? 'bg-purple-500/10 border-purple-500/50' 
                  : 'bg-zinc-900/30 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-purple-500 uppercase tracking-tight">
                  {trend.category}
                </span>
                <Clock className="w-3 h-3 text-zinc-600" />
              </div>
              <h3 className="text-sm font-medium text-zinc-200 line-clamp-2 leading-snug group-hover:text-white transition-colors">
                {trend.title}
              </h3>
              <div className="mt-3 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[10px] font-mono text-zinc-500 flex items-center gap-1">
                  <Hash className="w-3 h-3" />
                  Details
                </span>
              </div>
            </motion.button>
          ))
        )}
      </div>

      <div className="p-4 border-t border-zinc-800 bg-zinc-950/50">
        <div className="flex items-center gap-3 px-2 py-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
          <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
            <span className="text-[10px] font-bold text-purple-500">AI</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-zinc-300">Content Strategist</span>
            <span className="text-[10px] text-zinc-500 font-mono">Gemini 2.0 Flash</span>
          </div>
        </div>
      </div>
    </div>
  );
};
