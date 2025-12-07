
import React, { useState, useRef, useEffect } from 'react';
import CanvasDraw from '../components/CanvasDraw';
import { ArrowLeft, Check, Type, PenTool, Image as ImageIcon, Upload, X, CloudRain, Sun, Cloud, Snowflake, Zap, Smile, Frown, Meh, Heart, Coffee } from 'lucide-react';

interface CreatePageProps {
  onBack: () => void;
  onSubmit: (text: string, image: string | undefined, mood?: string, weather?: string) => Promise<void> | void;
}

export const CreatePage: React.FC<CreatePageProps> = ({ onBack, onSubmit }) => {
  const [text, setText] = useState('');
  const [activeTab, setActiveTab] = useState<'TEXT' | 'DRAW' | 'PHOTO'>('TEXT');
  const [drawingData, setDrawingData] = useState<string>('');
  const [photoData, setPhotoData] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // New Metadata State
  const [mood, setMood] = useState<string>('');
  const [weather, setWeather] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Responsive Canvas State
  const [canvasSize, setCanvasSize] = useState({ width: 300, height: 320 });

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      if (w >= 1024) {
        // Desktop
        setCanvasSize({ width: 800, height: 500 });
      } else if (w >= 640) {
        // Tablet
        setCanvasSize({ width: 600, height: 400 });
      } else {
        // Mobile - slightly less than full width to account for padding
        setCanvasSize({ width: w - 64, height: 350 });
      }
    };

    handleResize(); // Initial call
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSubmit = async () => {
    let finalImage = undefined;
    if (activeTab === 'DRAW') {
        finalImage = drawingData;
    } else if (activeTab === 'PHOTO') {
        finalImage = photoData;
    } else {
        // If on TEXT tab but has data from others, decide priority or just null
        finalImage = undefined;
    }

    if (!text.trim() && !finalImage) {
        alert("請輸入文字或畫一張圖！");
        return;
    }

    setIsSubmitting(true);
    try {
        await onSubmit(text, finalImage || undefined, mood, weather);
        setIsSubmitting(false); // Reset just in case component doesn't unmount
        onBack();
    } catch (error: any) {
        console.error("Submit Error:", error);
        alert(`發布失敗: ${error.message || '未知錯誤'}`);
        setIsSubmitting(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        // Limit file size to 800KB roughly to fit in Firestore
        if (file.size > 800 * 1024) {
            alert("照片太大了！請使用小一點的照片 (建議小於 800KB)，或者使用畫畫功能。");
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setPhotoData(reader.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-10 animate-fade-in relative">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6 sticky top-0 bg-brand-light/95 backdrop-blur-sm z-30 py-4 -mx-4 px-4 md:mx-0 md:px-0">
        <button onClick={onBack} disabled={isSubmitting} className="w-12 h-12 rounded-full bg-white shadow-soft flex items-center justify-center text-gray-500 hover:text-brand-dark transition-colors disabled:opacity-50">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-bold text-brand-dark">New Entry</h2>
        <button 
          onClick={handleSubmit}
          disabled={isSubmitting || (!text.trim() && !drawingData && !photoData)}
          className="w-12 h-12 rounded-full bg-brand-green text-white shadow-lg flex items-center justify-center hover:bg-green-600 transition-colors disabled:bg-gray-300 disabled:shadow-none"
        >
          {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
          ) : (
              <Check size={24} />
          )}
        </button>
      </div>

      <div className="bg-white rounded-[3rem] p-6 md:p-10 shadow-soft">
        
        {/* Type Switcher */}
        <div className="flex bg-gray-100 p-1.5 rounded-full mb-8 max-w-sm mx-auto">
             <button 
                onClick={() => setActiveTab('TEXT')}
                className={`flex-1 py-3 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'TEXT' ? 'bg-white shadow text-brand-dark' : 'text-gray-400'}`}
             >
                 <Type size={16} /> Text
             </button>
             <button 
                onClick={() => setActiveTab('DRAW')}
                className={`flex-1 py-3 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'DRAW' ? 'bg-white shadow text-brand-dark' : 'text-gray-400'}`}
             >
                 <PenTool size={16} /> Draw
             </button>
             <button 
                onClick={() => setActiveTab('PHOTO')}
                className={`flex-1 py-3 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'PHOTO' ? 'bg-white shadow text-brand-dark' : 'text-gray-400'}`}
             >
                 <ImageIcon size={16} /> Photo
             </button>
        </div>

        <div className="space-y-8">
            {/* Editor Area */}
            <div className="min-h-[300px]">
                {activeTab === 'TEXT' && (
                    <textarea 
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="What's on your mind today?"
                        className="w-full h-[400px] p-6 bg-gray-50 rounded-[2rem] border-2 border-transparent focus:border-brand-green/20 focus:bg-white focus:outline-none resize-none text-lg leading-relaxed text-brand-dark placeholder-gray-300 transition-all"
                        autoFocus
                    />
                )}

                {activeTab === 'DRAW' && (
                    <div className="flex flex-col items-center">
                        <CanvasDraw 
                            onExport={setDrawingData} 
                            width={canvasSize.width}
                            height={canvasSize.height}
                        />
                        <div className="mt-6 w-full">
                            <input 
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder="Add a caption to your drawing..."
                                className="w-full p-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-brand-green/20"
                            />
                        </div>
                    </div>
                )}

                {activeTab === 'PHOTO' && (
                    <div className="flex flex-col items-center">
                        {!photoData ? (
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full h-[300px] bg-gray-50 border-2 border-dashed border-gray-200 rounded-[2rem] flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 hover:border-brand-green/30 transition-all group"
                            >
                                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                                    <Upload className="text-brand-green" size={32} />
                                </div>
                                <p className="text-gray-400 font-bold">Click to upload photo (Max 800KB)</p>
                            </div>
                        ) : (
                            <div className="relative w-full rounded-[2rem] overflow-hidden shadow-md group">
                                <img src={photoData} className="w-full object-cover max-h-[500px]" alt="Preview" />
                                <button 
                                    onClick={() => setPhotoData('')}
                                    className="absolute top-4 right-4 w-10 h-10 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-red-500 transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        )}
                        <input 
                            type="file" 
                            ref={fileInputRef}
                            onChange={handlePhotoUpload}
                            accept="image/*"
                            className="hidden"
                        />
                        <div className="mt-6 w-full">
                            <input 
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder="Add a caption to your photo..."
                                className="w-full p-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-brand-green/20"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Metadata Selectors */}
            <div className="pt-8 border-t border-gray-100 space-y-6">
                
                {/* Mood Selector */}
                <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 block">How are you feeling?</label>
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                        {[
                            { icon: <Smile size={24} />, label: 'Happy', id: 'happy' },
                            { icon: <Coffee size={24} />, label: 'Chill', id: 'chill' },
                            { icon: <Heart size={24} />, label: 'Loved', id: 'loved' },
                            { icon: <Meh size={24} />, label: 'Okay', id: 'okay' },
                            { icon: <Frown size={24} />, label: 'Sad', id: 'sad' },
                            { icon: <Zap size={24} />, label: 'Energetic', id: 'energetic' },
                        ].map((m) => (
                            <button
                                key={m.id}
                                onClick={() => setMood(mood === m.id ? '' : m.id)}
                                className={`flex flex-col items-center gap-2 p-3 min-w-[80px] rounded-2xl border-2 transition-all ${
                                    mood === m.id 
                                    ? 'border-brand-yellow bg-yellow-50 text-brand-dark' 
                                    : 'border-transparent bg-gray-50 text-gray-400 hover:bg-gray-100'
                                }`}
                            >
                                {m.icon}
                                <span className="text-xs font-bold">{m.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Weather Selector */}
                <div>
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 block">Weather</label>
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                        {[
                            { icon: <Sun size={24} />, label: 'Sunny', id: 'sunny' },
                            { icon: <Cloud size={24} />, label: 'Cloudy', id: 'cloudy' },
                            { icon: <CloudRain size={24} />, label: 'Rainy', id: 'rainy' },
                            { icon: <Snowflake size={24} />, label: 'Snowy', id: 'snowy' },
                        ].map((w) => (
                            <button
                                key={w.id}
                                onClick={() => setWeather(weather === w.id ? '' : w.id)}
                                className={`flex flex-col items-center gap-2 p-3 min-w-[80px] rounded-2xl border-2 transition-all ${
                                    weather === w.id 
                                    ? 'border-brand-green bg-green-50 text-brand-dark' 
                                    : 'border-transparent bg-gray-50 text-gray-400 hover:bg-gray-100'
                                }`}
                            >
                                {w.icon}
                                <span className="text-xs font-bold">{w.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    </div>
  );
};
