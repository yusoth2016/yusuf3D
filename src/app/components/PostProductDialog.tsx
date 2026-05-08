import { useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';

interface PostProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (product: { title: string; price: number; seller: string; category: string; image: string }) => void;
}

export function PostProductDialog({ open, onOpenChange, onSubmit }: PostProductDialogProps) {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [seller, setSeller] = useState('');
  const [category, setCategory] = useState('Art & Decor');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setImageUrl('');
    }
  };

  const handleImageUrlChange = (url: string) => {
    setImageUrl(url);
    setImagePreview(url);
    setImageFile(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!imagePreview && !imageUrl) {
      toast.error('Please provide an image URL or upload an image file.');
      return;
    }

    onSubmit({
      title,
      price: parseFloat(price),
      seller,
      category,
      image: imagePreview || imageUrl,
    });
    setTitle('');
    setPrice('');
    setSeller('');
    setCategory('Art & Decor');
    setImageUrl('');
    setImageFile(null);
    setImagePreview('');
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2">
      <div className="bg-white rounded-xl max-w-sm w-full max-h-[95vh] flex flex-col">
        <div className="flex items-center justify-between px-3 py-2 border-b flex-shrink-0">
          <h3 className="text-sm font-medium">Post New Product</h3>
          <button
            onClick={() => onOpenChange(false)}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form id="post-product-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-2 space-y-2">
          <div>
            <label className="block text-xs text-gray-700 mb-1">Product Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Amazing 3D Print"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-700 mb-1">Price ($)</label>
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="29.99"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-700 mb-1">Seller Name</label>
            <input
              type="text"
              value={seller}
              onChange={(e) => setSeller(e.target.value)}
              required
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="YourShopName"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option>Art & Decor</option>
              <option>Toys & Games</option>
              <option>Tools & Parts</option>
              <option>Gadgets</option>
              <option>Jewelry</option>
              <option>Home & Garden</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-700 mb-1">Product Image</label>
            <div className="space-y-2">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Upload Image File</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-px bg-gray-300"></div>
                <span className="text-xs text-gray-500">OR</span>
                <div className="flex-1 h-px bg-gray-300"></div>
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Image URL</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => handleImageUrlChange(e.target.value)}
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              {imagePreview && (
                <div className="mt-1 flex justify-center">
                  <img
                    src={imagePreview}
                    alt="Product preview"
                    className="w-full max-h-32 object-cover rounded-lg border-2 border-gray-200"
                  />
                </div>
              )}
            </div>
          </div>

        </form>

        <div className="px-3 py-2 border-t flex-shrink-0">
          <button
            type="submit"
            form="post-product-form"
            className="w-full bg-blue-600 text-white py-2 text-sm rounded-lg hover:bg-blue-700 transition-colors"
          >
            Post Product
          </button>
        </div>
      </div>
    </div>
  );
}
