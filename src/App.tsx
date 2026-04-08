import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { ContentEditor } from './components/ContentEditor';
import { CustomPostForm } from './components/CustomPostForm';
import { TrendingTopic, ContentStrategy, Platform, CustomTopic } from './types';
import { fetchTrendingTopics, generateContentStrategy, generateCustomStrategy } from './services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, TrendingUp, Zap, Search, LayoutGrid, RefreshCcw } from 'lucide-react';

export default function App() {
  const [trends, setTrends] = useState<TrendingTopic[]>([]);
  const [selectedTrend, setSelectedTrend] = useState<TrendingTopic | CustomTopic | null>(null);
  const lastCustomTopic = useRef<CustomTopic | null>(null);
  const [strategy, setStrategy] = useState<ContentStrategy | null>(null);
  const [isLoadingTrends, setIsLoadingTrends] = useState(false);
  const [isGeneratingStrategy, setIsGeneratingStrategy] = useState(false);
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [strategyError, setStrategyError] = useState<string | null>(null);

  const loadTrends = useCallback(async () => {
    setIsLoadingTrends(true);
    try {
      const data = await fetchTrendingTopics();
      setTrends(data);
    } catch (error) {
      console.error("Failed to load trends", error);
    } finally {
      setIsLoadingTrends(false);
    }
  }, []);

  useEffect(() => {
    loadTrends();
  }, [loadTrends]);

  const handleSelectTrend = async (trend: TrendingTopic) => {
    setIsCustomMode(false);
    setSelectedTrend(trend);
    setStrategy(null);
    setStrategyError(null);
    setIsGeneratingStrategy(true);
    try {
      const data = await generateContentStrategy(trend);
      setStrategy(data);
    } catch (error: any) {
      console.error("Failed to generate strategy", error);
      setStrategyError(error?.message || "Failed to generate strategy. Please try again.");
    } finally {
      setIsGeneratingStrategy(false);
    }
  };

  const handleGenerateCustom = async (custom: CustomTopic) => {
    lastCustomTopic.current = custom;
    setSelectedTrend(custom);
    setStrategy(null);
    setStrategyError(null);
    setIsCustomMode(false);
    setIsGeneratingStrategy(true);
    try {
      const data = await generateCustomStrategy(custom);
      setStrategy(data);
    } catch (error: any) {
      console.error("Failed to generate custom strategy", error);
      setStrategyError(error?.message || "Failed to generate custom post. Please try again.");
    } finally {
      setIsGeneratingStrategy(false);
    }
  };

  const handleRetry = () => {
    if (lastCustomTopic.current) {
      handleGenerateCustom(lastCustomTopic.current);
    } else if (selectedTrend && !('tone' in selectedTrend)) {
      handleSelectTrend(selectedTrend as TrendingTopic);
    }
  };

  const handleUpdatePost = (platform: Platform, content: string) => {
    if (!strategy) return;
    setStrategy({
      ...strategy,
      posts: strategy.posts.map(p => 
        p.platform === platform ? { ...p, content } : p
      )
    });
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-purple-500/30 selection:text-purple-200">
      <Sidebar 
        trends={trends}
        selectedTrendId={selectedTrend?.id}
        onSelectTrend={handleSelectTrend}
        onSelectCustom={() => {
          setIsCustomMode(true);
          setSelectedTrend(null);
          setStrategy(null);
          setStrategyError(null);
          lastCustomTopic.current = null;
        }}
        onRefresh={loadTrends}
        isLoading={isLoadingTrends}
      />

      <main className="flex-1 flex flex-col relative overflow-hidden">
        <AnimatePresence mode="wait">
          {isCustomMode ? (
            <motion.div
              key="custom"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col items-center justify-center p-8"
            >
              <div className="max-w-2xl w-full space-y-8">
                <div className="text-center space-y-2">
                  <h2 className="text-4xl font-bold tracking-tight">Custom Post Generator</h2>
                  <p className="text-zinc-500">Tell us what you want to post about and we'll handle the rest.</p>
                </div>
                <CustomPostForm 
                  onGenerate={handleGenerateCustom}
                  isLoading={isGeneratingStrategy}
                />
              </div>
            </motion.div>
          ) : !selectedTrend ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex-1 flex flex-col items-center justify-center p-8 text-center"
            >
              <div className="relative mb-12">
                <div className="absolute inset-0 bg-purple-500/20 blur-[100px] rounded-full" />
                <div className="relative w-32 h-32 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-2xl">
                  <TrendingUp className="w-12 h-12 text-purple-500" />
                </div>
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-lg"
                >
                  <Sparkles className="w-5 h-5 text-purple-400" />
                </motion.div>
              </div>
              
              <h2 className="text-5xl font-bold tracking-tight mb-6 max-w-xl leading-tight">
                Your AI Social Media <span className="text-purple-500">Content Strategist</span>
              </h2>
              <p className="text-zinc-500 text-xl max-w-lg mb-12 leading-relaxed">
                Select a trending topic from the sidebar to generate platform-optimized posts instantly.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl w-full">
                {[
                  { icon: <Zap className="w-4 h-4" />, title: "Real-time Trends", desc: "Powered by Google Search" },
                  { icon: <Search className="w-4 h-4" />, title: "Deep Insights", desc: "AI-driven content analysis" },
                  { icon: <LayoutGrid className="w-4 h-4" />, title: "Multi-platform", desc: "Optimized for every network" }
                ].map((feature, i) => (
                  <div key={i} className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 text-left hover:border-zinc-700 transition-all group">
                    <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center mb-4 group-hover:bg-purple-500/10 group-hover:text-purple-500 transition-all">
                      {feature.icon}
                    </div>
                    <h3 className="text-sm font-bold mb-2">{feature.title}</h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : isGeneratingStrategy ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center p-8 gap-8"
            >
              <div className="relative">
                <div className="w-24 h-24 rounded-full border-4 border-zinc-900 border-t-purple-500 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-purple-500 animate-pulse" />
                </div>
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-bold tracking-tight">Crafting Strategy</h3>
                <p className="text-zinc-500 font-mono text-sm animate-pulse">Analyzing {selectedTrend.title}...</p>
              </div>
            </motion.div>
          ) : strategyError ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center p-8 gap-6 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <Zap className="w-8 h-8 text-red-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-zinc-100">Strategy Generation Failed</h3>
                <p className="text-zinc-500 text-sm max-w-md">{strategyError}</p>
              </div>
              <button
                onClick={handleRetry}
                className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm transition-all flex items-center gap-2"
              >
                <RefreshCcw className="w-4 h-4" />
                Retry
              </button>
            </motion.div>
          ) : strategy ? (
            <motion.div 
              key="editor"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 flex flex-col"
            >
              <ContentEditor 
                topic={strategy.topic}
                posts={strategy.posts}
                onUpdatePost={handleUpdatePost}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>
    </div>
  );
}
