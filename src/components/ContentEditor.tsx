import React, { useState, useEffect, useCallback } from 'react';
import { GeneratedPost, Platform, TrendingTopic, CustomTopic } from '../types';
import { Linkedin, Twitter, Instagram, Copy, Check, Image as ImageIcon, Sparkles, Send, RefreshCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generatePostImage } from '../services/geminiService';

interface ContentEditorProps {
  topic: TrendingTopic | CustomTopic;
  posts: GeneratedPost[];
  onUpdatePost: (platform: Platform, content: string) => void;
}

export const ContentEditor: React.FC<ContentEditorProps> = ({ 
  topic, 
  posts, 
  onUpdatePost 
}) => {
  const [activePlatform, setActivePlatform] = useState<Platform>('linkedin');
  const [copied, setCopied] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<Record<string, string>>({});

  const activePost = posts.find(p => p.platform === activePlatform);

  // Automatically trigger image generation for the active platform if it hasn't been generated yet
  useEffect(() => {
    if (activePost?.imagePrompt && !generatedImages[activePlatform] && !isGeneratingImage) {
      handleGenerateImage();
    }
  }, [activePlatform, activePost, generatedImages]);

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    setCopied(activePlatform);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleGenerateImage = useCallback(async () => {
    if (!activePost?.imagePrompt) return;
    setIsGeneratingImage(true);
    try {
      const url = await generatePostImage(activePost.imagePrompt);
      setGeneratedImages(prev => ({ ...prev, [activePlatform]: url }));
    } catch (error) {
      console.error("Image generation failed", error);
    } finally {
      setIsGeneratingImage(false);
    }
  }, [activePost?.imagePrompt, activePlatform]);

  // Auto-generate image for active platform when switching tabs
  useEffect(() => {
    if (activePost?.imagePrompt && !generatedImages[activePlatform] && !isGeneratingImage) {
      handleGenerateImage();
    }
  }, [activePlatform, activePost?.imagePrompt, isGeneratingImage, handleGenerateImage, generatedImages]);

  const platformIcons = {
    linkedin: <Linkedin className="w-4 h-4" />,
    twitter: <Twitter className="w-4 h-4" />,
    instagram: <Instagram className="w-4 h-4" />
  };

  return (
    <div className="flex-1 flex flex-col bg-zinc-950 overflow-hidden">
      <div className="p-8 border-b border-zinc-900 bg-zinc-950/50 backdrop-blur-md">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <span className="px-2 py-1 rounded bg-purple-500/10 border border-purple-500/20 text-[10px] font-mono text-purple-500 uppercase tracking-widest">
              {topic.category}
            </span>
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
              {new Date(topic.timestamp).toLocaleDateString()}
            </span>
          </div>
          <h2 className="text-4xl font-bold text-zinc-100 tracking-tight mb-4 leading-tight">
            {topic.title}
          </h2>
          <p className="text-zinc-400 text-lg leading-relaxed max-w-2xl">
            {topic.summary}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 bg-zinc-950">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex items-center gap-1 p-1 bg-zinc-900 rounded-xl w-fit border border-zinc-800">
            {(['linkedin', 'twitter', 'instagram'] as Platform[]).map((p) => (
              <button
                key={p}
                onClick={() => setActivePlatform(p)}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activePlatform === p 
                    ? 'bg-zinc-800 text-white shadow-lg border border-zinc-700' 
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {platformIcons[p]}
                <span className="capitalize">{p}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-mono text-zinc-500 uppercase tracking-widest">
                  Content Editor
                </h3>
                <button 
                  onClick={() => handleCopy(activePost?.content || '')}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all text-xs text-zinc-400 hover:text-white"
                >
                  {copied === activePlatform ? <Check className="w-3 h-3 text-purple-500" /> : <Copy className="w-3 h-3" />}
                  {copied === activePlatform ? 'Copied' : 'Copy Text'}
                </button>
              </div>

              <div className="relative group">
                <textarea
                  value={activePost?.content || ''}
                  onChange={(e) => onUpdatePost(activePlatform, e.target.value)}
                  className="w-full h-80 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 text-zinc-200 text-lg leading-relaxed focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all resize-none"
                  placeholder="Generating content..."
                />
                <div className="absolute bottom-4 right-4 flex gap-2">
                  {activePost?.hashtags.map((tag, i) => (
                    <span key={i} className="text-xs text-purple-500 font-mono">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-purple-500/5 border border-purple-500/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-500" />
                    <span className="text-sm font-medium text-purple-500">AI Visual Generation</span>
                  </div>
                  <button 
                    onClick={handleGenerateImage}
                    disabled={isGeneratingImage}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-500 text-zinc-950 text-xs font-bold hover:bg-purple-400 transition-all disabled:opacity-50"
                  >
                    {isGeneratingImage ? <RefreshCcw className="w-3 h-3 animate-spin" /> : <ImageIcon className="w-3 h-3" />}
                    Generate Image
                  </button>
                </div>
                <p className="text-xs text-zinc-500 italic leading-relaxed">
                  Prompt: {activePost?.imagePrompt}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-sm font-mono text-zinc-500 uppercase tracking-widest">
                Live Preview
              </h3>
              <div className="rounded-3xl border border-zinc-800 bg-zinc-900/30 overflow-hidden shadow-2xl aspect-[4/5] relative flex flex-col">
                <div className="p-4 border-b border-zinc-800 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700" />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-zinc-200">TrendPulse AI</span>
                    <span className="text-[10px] text-zinc-500">Sponsored</span>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto">
                  <div className="aspect-square bg-zinc-800 relative overflow-hidden">
                    {isGeneratingImage ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-zinc-900/80 backdrop-blur-sm">
                        <RefreshCcw className="w-8 h-8 text-purple-500 animate-spin" />
                        <span className="text-xs font-mono text-purple-500 animate-pulse">Generating Visual...</span>
                      </div>
                    ) : generatedImages[activePlatform] ? (
                      <img 
                        src={generatedImages[activePlatform]} 
                        alt="Generated" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-zinc-900">
                        <img 
                          src={`https://picsum.photos/seed/${topic.id}-${activePlatform}/800/800?blur=2`}
                          alt="Placeholder"
                          className="absolute inset-0 w-full h-full object-cover opacity-30 grayscale"
                          referrerPolicy="no-referrer"
                        />
                        <div className="relative z-10 flex flex-col items-center gap-2">
                          <ImageIcon className="w-10 h-10 text-zinc-700" />
                          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-600">Waiting for AI Visual...</span>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="p-6 space-y-4">
                    <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                      {activePost?.content}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activePost?.hashtags.map((tag, i) => (
                        <span key={i} className="text-xs text-blue-400">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-4 border-t border-zinc-800 bg-zinc-900/50 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-4 h-4 rounded-sm border border-zinc-700" />
                    <div className="w-4 h-4 rounded-sm border border-zinc-700" />
                    <div className="w-4 h-4 rounded-sm border border-zinc-700" />
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-100 text-zinc-950 text-[10px] font-bold uppercase tracking-wider">
                    Post Now
                    <Send className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
