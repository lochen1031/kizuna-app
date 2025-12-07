import React, { useRef, useState, useEffect } from 'react';
import { Eraser, RotateCcw, Pen } from 'lucide-react';

interface CanvasDrawProps {
  onExport: (dataUrl: string) => void;
  width?: number;
  height?: number;
}

const CanvasDraw: React.FC<CanvasDrawProps> = ({ onExport, width = 600, height = 400 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [color, setColor] = useState('#1F2937');
  const [lineWidth, setLineWidth] = useState(3);
  const [isEmpty, setIsEmpty] = useState(true);

  // Extended Color Palette
  const colors = [
    '#1F2937', // Black/Dark
    '#EF4444', // Red
    '#F59E0B', // Orange
    '#10B981', // Green
    '#3B82F6', // Blue
    '#8B5CF6', // Purple
    '#EC4899', // Pink
    '#9CA3AF', // Gray
  ];

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    setIsEmpty(false);
    
    const { offsetX, offsetY } = getCoordinates(e, canvas);
    ctx.beginPath();
    ctx.moveTo(offsetX, offsetY);
    
    // Logic for Eraser vs Pen
    if (tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = 20; // Eraser is bigger
    } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
    }
    
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { offsetX, offsetY } = getCoordinates(e, canvas);
    ctx.lineTo(offsetX, offsetY);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
        // We need to revert composite operation to default for export to work correctly if needed later
        // But for toDataURL it renders what's visible.
        onExport(canvas.toDataURL('image/png'));
    }
  };

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    const rect = canvas.getBoundingClientRect();
    return {
      offsetX: clientX - rect.left,
      offsetY: clientY - rect.top
    };
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setIsEmpty(true);
    onExport('');
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if(!canvas) return;
    const preventDefault = (e: TouchEvent) => {
        if(e.target === canvas) e.preventDefault();
    }
    canvas.addEventListener('touchstart', preventDefault, { passive: false });
    canvas.addEventListener('touchmove', preventDefault, { passive: false });
    canvas.addEventListener('touchend', preventDefault, { passive: false });
    return () => {
        canvas.removeEventListener('touchstart', preventDefault);
        canvas.removeEventListener('touchmove', preventDefault);
        canvas.removeEventListener('touchend', preventDefault);
    }
  }, []);

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      
      {/* Canvas Container */}
      <div className="relative rounded-[2rem] overflow-hidden shadow-soft bg-white border-2 border-gray-100 cursor-crosshair touch-none">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="bg-white block"
        />
        {isEmpty && (
           <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-gray-300 font-bold bg-white/50">
               <span className="bg-white px-4 py-2 rounded-full shadow-sm">Start drawing here...</span>
           </div>
        )}
      </div>

      {/* Modern Floating Toolbar */}
      <div className="flex flex-wrap items-center justify-center gap-4 bg-white px-6 py-4 rounded-[2rem] shadow-float border border-white max-w-full">
        
        {/* Tool Switcher */}
        <div className="flex bg-gray-100 p-1 rounded-full">
            <button 
                onClick={() => setTool('pen')}
                className={`p-2 rounded-full transition-all ${tool === 'pen' ? 'bg-white shadow text-brand-dark' : 'text-gray-400'}`}
            >
                <Pen size={20} />
            </button>
            <button 
                onClick={() => setTool('eraser')}
                className={`p-2 rounded-full transition-all ${tool === 'eraser' ? 'bg-white shadow text-brand-dark' : 'text-gray-400'}`}
            >
                <Eraser size={20} />
            </button>
        </div>

        <div className="w-px h-8 bg-gray-200 hidden sm:block"></div>
        
        {/* Colors (Only visible if Pen is active) */}
        <div className={`flex gap-2 transition-opacity ${tool === 'eraser' ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
            {colors.map(c => (
                <button 
                    key={c}
                    onClick={() => { setColor(c); setTool('pen'); }} 
                    className={`w-7 h-7 rounded-full transition-transform hover:scale-110 flex items-center justify-center ${color === c ? 'ring-2 ring-offset-2 ring-gray-300 scale-110' : ''}`}
                    style={{ backgroundColor: c }}
                />
            ))}
        </div>
        
        <div className="w-px h-8 bg-gray-200 hidden sm:block"></div>
        
        {/* Size (Only visible if Pen is active) */}
        <div className={`flex gap-2 items-center ${tool === 'eraser' ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
            {[2, 4, 8, 12].map(size => (
                 <button 
                    key={size}
                    onClick={() => { setLineWidth(size); setTool('pen'); }} 
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-gray-100 ${lineWidth === size ? 'bg-gray-100' : ''}`}
                 >
                     <div className="bg-brand-dark rounded-full" style={{ width: size, height: size }}></div>
                 </button>
            ))}
        </div>

        <div className="w-px h-8 bg-gray-200 hidden sm:block"></div>

        <button onClick={clearCanvas} className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
            <RotateCcw size={20} />
        </button>
      </div>
    </div>
  );
};

export default CanvasDraw;