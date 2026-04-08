import React, { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { CustomTopic } from '../types';

interface CustomPostFormProps {
  onGenerate: (custom: CustomTopic) => void;
  isLoading: boolean;
}

export const CustomPostForm: React.FC<CustomPostFormProps> = ({ onGenerate, isLoading }) => {
  const [content, setContent] = useState('');
  const [tone, setTone] = useState('Professional');
  const [goal, setGoal] = useState('Share a story');
  const [includeEmojis, setIncludeEmojis] = useState('Yes');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const custom: CustomTopic = {
      id: `custom-${Date.now()}`,
      title: content.slice(0, 50) + (content.length > 50 ? '...' : ''),
      summary: content,
      category: 'Custom',
      timestamp: new Date().toISOString(),
      tone,
      goal,
      includeEmojis: includeEmojis === 'Yes'
    };

    onGenerate(custom);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-zinc-900/50 p-8 rounded-3xl border border-zinc-800 backdrop-blur-sm">
      <div className="space-y-2">
        <label className="text-sm font-medium text-zinc-400">What's your post about?</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="got a job in google"
          className="w-full h-32 bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-zinc-200 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all resize-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-400">Tone</label>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-200 focus:outline-none focus:border-purple-500/50 transition-all appearance-none cursor-pointer"
          >
            <option>Professional</option>
            <option>Casual</option>
            <option>Witty</option>
            <option>Inspirational</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-400">Goal</label>
          <select
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-200 focus:outline-none focus:border-purple-500/50 transition-all appearance-none cursor-pointer"
          >
            <option>Share a story</option>
            <option>Educate</option>
            <option>Promote</option>
            <option>Engage</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-400">Include emojis?</label>
          <select
            value={includeEmojis}
            onChange={(e) => setIncludeEmojis(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-200 focus:outline-none focus:border-purple-500/50 transition-all appearance-none cursor-pointer"
          >
            <option>Yes</option>
            <option>No</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || !content.trim()}
        className="w-full py-4 rounded-2xl bg-zinc-100 text-zinc-950 font-bold flex items-center justify-center gap-2 hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
      >
        {isLoading ? (
          <Sparkles className="w-5 h-5 animate-pulse text-purple-600" />
        ) : (
          <>
            Generate posts
            <Send className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </>
        )}
      </button>
    </form>
  );
};
