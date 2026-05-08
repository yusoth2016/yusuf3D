import { Heart, ShoppingCart, Zap } from 'lucide-react';
import { useState } from 'react';

interface ProductCardProps {
  id: string;
  title: string;
  price: number;
  image: string;
  seller: string;
  category: string;
  likes: number;
  onAddToCart?: (id: string) => void;
  onBuyNow?: (id: string) => void;
  onLike?: (id: string, newLikeCount: number) => void;
}

export function ProductCard({ id, title, price, image, seller, category, likes, onAddToCart, onBuyNow, onLike }: ProductCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(likes);

  const handleLike = () => {
    const newCount = isLiked ? likeCount - 1 : likeCount + 1;
    setLikeCount(newCount);
    setIsLiked(!isLiked);
    onLike?.(id, newCount);
  };

  return (
    <div className="bg-white rounded-lg sm:rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <img src={image} alt={title} className="w-full h-full object-cover" />
        <button
          onClick={handleLike}
          className="absolute top-1 right-1 sm:top-3 sm:right-3 p-1 sm:p-2 rounded-full bg-white/90 hover:bg-white transition-colors"
        >
          <Heart
            className={`w-3 h-3 sm:w-5 sm:h-5 ${isLiked ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
          />
        </button>
      </div>
      <div className="p-1.5 sm:p-4 lg:p-5">
        <div className="flex items-start justify-between mb-0.5 sm:mb-2 gap-1">
          <h3 className="flex-1 text-[11px] sm:text-base lg:text-lg line-clamp-2 leading-tight">{title}</h3>
          <span className="text-blue-600 text-[11px] sm:text-base font-bold flex-shrink-0">${price.toFixed(2)}</span>
        </div>
        <p className="text-gray-600 text-[9px] sm:text-sm mb-0.5 truncate">by {seller}</p>
        <p className="text-gray-500 text-[9px] sm:text-sm mb-1.5 sm:mb-4 truncate">{category}</p>
        <div className="flex flex-col gap-1 sm:gap-2">
          <div className="flex items-center justify-between">
            <span className="text-gray-500 text-[9px] sm:text-sm">{likeCount} likes</span>
          </div>
          <div className="flex gap-1 sm:gap-2">
            <button
              onClick={() => onBuyNow?.(id)}
              className="flex-1 bg-green-600 text-white px-2 py-1 sm:px-4 sm:py-2 rounded sm:rounded-lg hover:bg-green-700 transition-colors text-[9px] sm:text-sm"
            >
              Buy Now
            </button>
            <button
              onClick={() => onAddToCart?.(id)}
              className="flex-1 flex items-center justify-center gap-0.5 sm:gap-2 bg-blue-600 text-white px-2 py-1 sm:px-4 sm:py-2 rounded sm:rounded-lg hover:bg-blue-700 transition-colors text-[9px] sm:text-sm"
            >
              <ShoppingCart className="w-2.5 h-2.5 sm:w-4 sm:h-4" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
