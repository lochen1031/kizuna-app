
import React from 'react';
import { Diary } from '../types';
import { BookOpen, Lock, Users, ArrowRight } from 'lucide-react';

interface DiaryListProps {
  diaries: Diary[];
  onSelectDiary: (id: string) => void;
  onCreateNew: () => void;
}

export const DiaryList: React.FC<DiaryListProps> = ({ diaries, onSelectDiary, onCreateNew }) => {
  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex justify-between items-end">
        <div>
           <h2 className="text-3xl font-bold text-brand-dark font-display">My Diaries</h2>
           <p className="text-gray-400 text-sm mt-1">Select a collection to view</p>
        </div>
      </div>

      {/* Responsive Grid: 1 col on mobile, 2 cols on tablet (sm), 3 cols on desktop (lg) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* New Diary CTA Card - Spans 2 columns on larger screens for magazine look */}
        <div className="sm:col-span-2 bg-brand-dark rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-float min-h-[240px] flex flex-col justify-center">
            <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-2">Create new memories</h3>
                <p className="text-gray-400 text-sm mb-6 max-w-[80%] sm:max-w-[60%]">Start a new exchange diary with your close friends today and keep your moments alive.</p>
                <button 
                    onClick={onCreateNew}
                    className="bg-brand-green text-white px-6 py-3 rounded-full font-bold text-sm shadow-lg hover:bg-green-600 transition-colors inline-flex items-center gap-2"
                >
                    Let's start <ArrowRight size={16} />
                </button>
            </div>
            {/* Abstract bg shapes */}
            <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
            <div className="absolute right-20 bottom-0 w-32 h-32 bg-brand-green/20 rounded-full blur-xl"></div>
            <div className="absolute left-0 bottom-0 w-48 h-48 bg-brand-yellow/5 rounded-full -ml-10 -mb-10 blur-2xl"></div>
        </div>

        {diaries.map((diary, index) => {
           // Alternate simple styles for variety
           const isEven = index % 2 === 0;
           return (
            <div 
                key={diary.id}
                onClick={() => onSelectDiary(diary.id)}
                className="group bg-white rounded-[2rem] p-5 flex flex-col justify-between shadow-soft hover:shadow-float transition-all cursor-pointer border border-transparent hover:border-brand-green/30 min-h-[220px]"
            >
                <div className="flex items-start justify-between">
                    <div className={`w-16 h-16 rounded-[1.2rem] flex items-center justify-center shrink-0 ${isEven ? 'bg-brand-yellow/20' : 'bg-brand-green/20'}`}>
                        <span className="text-3xl">{isEven ? '📒' : '🌿'}</span>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-brand-dark group-hover:text-white transition-colors">
                        <ArrowRight size={18} />
                    </div>
                </div>

                <div className="mt-4">
                    <div className="flex justify-between items-start">
                        <h3 className="text-lg font-bold text-brand-dark truncate pr-2">{diary.title}</h3>
                        {diary.isPrivate && <Lock size={14} className="text-gray-300 mt-1" />}
                    </div>
                    <p className="text-gray-400 text-xs line-clamp-2 mt-1 mb-4 h-8">{diary.description}</p>
                    
                    <div className="flex items-center gap-2 pt-2 border-t border-gray-50">
                        <div className="flex -space-x-2">
                            {/* Fake avatars for visual cue */}
                            <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white"></div>
                            <div className="w-6 h-6 rounded-full bg-gray-300 border-2 border-white"></div>
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{diary.participantIds.length} members</span>
                    </div>
                </div>
            </div>
           );
        })}
        
        {/* Placeholder for empty state if needed */}
        {diaries.length === 0 && (
          <div className="col-span-1 sm:col-span-2 lg:col-span-3 text-center py-12">
            <p className="text-gray-400">No diaries found.</p>
          </div>
        )}
      </div>
    </div>
  );
};
