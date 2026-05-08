import { X, Pencil, Eraser, Undo, RotateCcw, Download, ShoppingCart, Palette } from 'lucide-react';
import { useRef, useState, useEffect } from 'react';
import { toast } from 'sonner';

interface DrawPageProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddToCart: () => void;
  currentUser: any;
}

export function DrawPage({ open, onOpenChange, onAddToCart, currentUser }: DrawPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(3);
  const [history, setHistory] = useState<Array<{ imageData: ImageData; distance: number }>>([]);
  const [drawingName, setDrawingName] = useState('');
  const [distanceDrawn, setDistanceDrawn] = useState(0); // in pixels
  const [inches, setInches] = useState(0);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [lastPos, setLastPos] = useState<{ x: number; y: number } | null>(null);

  const colors = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF',
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080',
    '#FFC0CB', '#A52A2A', '#808080', '#FFD700', '#4B0082'
  ];

  useEffect(() => {
    if (open && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Set canvas size
        canvas.width = 800;
        canvas.height = 600;

        // Fill with white background
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Reset state
        setDistanceDrawn(0);
        setInches(0);
        setCurrentPrice(0);
        setDrawingName('');
        setHistory([]);
        setLastPos(null);

        // Save initial state
        saveToHistory();
      }
    }
  }, [open]);

  useEffect(() => {
    // Recalculate price whenever distance changes
    // Convert pixels to inches (96 DPI standard: 1 inch = 96 pixels)
    const PIXELS_PER_INCH = 96;
    const inchesDrawn = distanceDrawn / PIXELS_PER_INCH;
    setInches(inchesDrawn);

    // Calculate price: every 1 inch = $2
    const price = Math.max(2, Math.ceil(inchesDrawn) * 2);
    setCurrentPrice(price);
  }, [distanceDrawn]);

  const saveToHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      setHistory([...history, { imageData, distance: distanceDrawn }]);
    }
  };

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const getTouchPos = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const touch = e.touches[0];

    return {
      x: (touch.clientX - rect.left) * scaleX,
      y: (touch.clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const pos = 'touches' in e ? getTouchPos(e) : getMousePos(e);
    setLastPos(pos);

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = 'touches' in e ? getTouchPos(e) : getMousePos(e);

    // Calculate distance traveled (only for pen, not eraser)
    if (lastPos && tool === 'pen') {
      const dx = pos.x - lastPos.x;
      const dy = pos.y - lastPos.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      setDistanceDrawn(prev => prev + distance);
    }
    setLastPos(pos);

    if (tool === 'pen') {
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.globalCompositeOperation = 'source-over';
    } else {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = lineWidth * 3;
      ctx.globalCompositeOperation = 'destination-out';
    }

    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      setLastPos(null);
      saveToHistory();
    }
  };

  const handleUndo = () => {
    if (history.length <= 1) {
      toast.error('Nothing to undo');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const newHistory = [...history];
    newHistory.pop(); // Remove current state
    const previousState = newHistory[newHistory.length - 1];

    if (previousState) {
      ctx.putImageData(previousState.imageData, 0, 0);
      setHistory(newHistory);
      setDistanceDrawn(previousState.distance);
      toast.success('Undone');
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHistory([]);
    setDistanceDrawn(0);
    setInches(0);
    setCurrentPrice(0);
    saveToHistory();
    toast.success('Canvas cleared');
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `${drawingName || 'my-drawing'}.png`;
    link.href = canvas.toDataURL();
    link.click();
    toast.success('Drawing downloaded!');
  };

  const handleBuyDrawing = () => {
    if (!currentUser) {
      toast.error('Please login to purchase your drawing');
      onOpenChange(false);
      return;
    }

    if (!drawingName.trim()) {
      toast.error('Please name your drawing first');
      return;
    }

    if (distanceDrawn === 0 || currentPrice === 0) {
      toast.error('Please draw something first!');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    // Save drawing to localStorage
    const drawingData = canvas.toDataURL();
    const customDrawings = JSON.parse(localStorage.getItem('customDrawings') || '[]');

    const newDrawing = {
      id: 'custom-' + Date.now(),
      name: drawingName,
      image: drawingData,
      price: currentPrice,
      inches: inches,
      timestamp: new Date().toISOString()
    };

    customDrawings.push(newDrawing);
    localStorage.setItem('customDrawings', JSON.stringify(customDrawings));

    onAddToCart();
    toast.success(`"${drawingName}" added to cart! ($${currentPrice.toFixed(2)}) - ${inches.toFixed(1)} inches drawn`);
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-xl max-w-6xl w-full h-[95vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-b bg-gradient-to-r from-purple-50 to-pink-50">
          <div>
            <h3 className="text-base sm:text-xl font-bold">Draw Your Design</h3>
            <p className="text-xs sm:text-sm text-gray-600">
              {inches > 0 ? (
                <>
                  {inches.toFixed(1)} inches drawn • <span className="font-bold text-purple-600">${currentPrice.toFixed(2)}</span>
                </>
              ) : (
                'Every 1 inch = $2 (minimum $2)'
              )}
            </p>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 overflow-auto p-2 sm:p-4 flex items-center justify-center bg-gray-50">
          <div className="relative inline-block">
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="border-2 border-gray-300 rounded-lg bg-white cursor-crosshair max-w-full h-auto"
              style={{ touchAction: 'none' }}
            />
          </div>
        </div>

        {/* Tools */}
        <div className="p-3 sm:p-4 border-t bg-white">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-3">
            {/* Drawing Name */}
            <input
              type="text"
              value={drawingName}
              onChange={(e) => setDrawingName(e.target.value)}
              placeholder="Name your drawing..."
              className="flex-1 min-w-[150px] px-3 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {/* Tool Selection */}
            <div className="flex gap-1 sm:gap-2">
              <button
                onClick={() => setTool('pen')}
                className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm transition-colors ${
                  tool === 'pen'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Pencil className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Pen</span>
              </button>
              <button
                onClick={() => setTool('eraser')}
                className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm transition-colors ${
                  tool === 'eraser'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Eraser className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Eraser</span>
              </button>
            </div>

            {/* Line Width */}
            <div className="flex items-center gap-2">
              <label className="text-xs sm:text-sm text-gray-700">Size:</label>
              <input
                type="range"
                min="1"
                max="20"
                value={lineWidth}
                onChange={(e) => setLineWidth(Number(e.target.value))}
                className="w-16 sm:w-24"
              />
              <span className="text-xs sm:text-sm text-gray-600 w-6">{lineWidth}</span>
            </div>

            {/* Actions */}
            <div className="flex gap-1 sm:gap-2 ml-auto">
              <button
                onClick={handleUndo}
                className="flex items-center gap-1 px-2 sm:px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-xs sm:text-sm"
                title="Undo"
              >
                <Undo className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Undo</span>
              </button>
              <button
                onClick={handleClear}
                className="flex items-center gap-1 px-2 sm:px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-xs sm:text-sm"
                title="Clear"
              >
                <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Clear</span>
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center gap-1 px-2 sm:px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-xs sm:text-sm"
                title="Download"
              >
                <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Save</span>
              </button>
            </div>
          </div>

          {/* Pricing Info */}
          <div className="mb-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-900">
              💰 <span className="font-medium">Pricing:</span> Every 1 inch you draw = $2 (minimum $2)
              {inches > 0 && (
                <span className="ml-2 text-purple-700 font-bold">
                  Current: {inches.toFixed(1)} inches = ${currentPrice.toFixed(2)}
                </span>
              )}
            </p>
          </div>

          {/* Color Palette */}
          <div className="flex items-center gap-2 mb-3">
            <Palette className="w-4 h-4 text-gray-600" />
            <div className="flex flex-wrap gap-1 sm:gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                    color === c ? 'border-blue-500 scale-110' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-6 h-6 sm:w-8 sm:h-8 rounded-full cursor-pointer"
                title="Custom color"
              />
            </div>
          </div>

          {/* Buy Button */}
          <button
            onClick={handleBuyDrawing}
            disabled={!drawingName.trim() || inches === 0}
            className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed text-sm sm:text-base font-medium"
          >
            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
            {inches > 0 ? (
              <>Add to Cart - ${currentPrice.toFixed(2)}</>
            ) : (
              <>Draw to Calculate Price</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
