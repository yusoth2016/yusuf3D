import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface Product {
  id: string;
  title: string;
  price: number;
  image: string;
  seller: string;
  category: string;
}

interface EditProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  onSubmit: (product: Product) => void;
}

export function EditProductDialog({ open, onOpenChange, product, onSubmit }: EditProductDialogProps) {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [seller, setSeller] = useState('');
  const [category, setCategory] = useState('Art & Decor');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    if (product) {
      setTitle(product.title);
      setPrice(product.price.toString());
      setSeller(product.seller);
      setCategory(product.category);
      setImageUrl(product.image);
    }
  }, [product]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    onSubmit({
      ...product,
      title,
      price: parseFloat(price),
      seller,
      category,
      image: imageUrl
    });

    onOpenChange(false);
  };

  if (!open || !product) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2">
      <div className="bg-white rounded-xl max-w-sm w-full max-h-[95vh] flex flex-col">
        <div className="flex items-center justify-between px-3 py-2 border-b flex-shrink-0">
          <h3 className="text-sm font-medium">Edit Product</h3>
          <button
            onClick={() => onOpenChange(false)}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form id="edit-product-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-2 space-y-2">
          <div>
            <label className="block text-xs text-gray-700 mb-1">Product Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
            <label className="block text-xs text-gray-700 mb-1">Image URL</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {imageUrl && (
            <div className="mt-1 flex justify-center">
              <img
                src={imageUrl}
                alt="Product preview"
                className="w-full max-h-32 object-cover rounded-lg border-2 border-gray-200"
              />
            </div>
          )}
        </form>

        <div className="px-3 py-2 border-t flex-shrink-0">
          <button
            type="submit"
            form="edit-product-form"
            className="w-full bg-blue-600 text-white py-2 text-sm rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
