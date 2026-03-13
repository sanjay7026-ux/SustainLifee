import React, { useState, useEffect } from 'react';
import Header from './Header';
import { UserData } from '../types';
import { ShoppingBag, Tag, Clock, MapPin, Store, X, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MarketplaceProps {
  userData: UserData;
  onNavigate: (page: string) => void;
}

interface FoodItem {
  id: string;
  name: string;
  quantity: string;
  category: string;
  expiresAt: string;
  location: string;
  description: string;
  price: number;
}

const Marketplace: React.FC<MarketplaceProps> = ({ userData, onNavigate }) => {
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedFood, setSelectedFood] = useState<{ id: string, name: string, price: number } | null>(null);
  const [voucherCode, setVoucherCode] = useState('');
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  // Auto-hide toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    const fetchFoods = async () => {
      try {
        const res = await fetch('/api/vendor/foods');
        const data = await res.json();
        setFoods(data);
      } catch (err) {
        console.error('Failed to fetch foods', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFoods();
  }, []);

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFood || !voucherCode) return;
    
    setPurchaseLoading(true);

    try {
      const res = await fetch('/api/marketplace/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodId: selectedFood.id, voucherCode })
      });
      
      const data = await res.json();
      if (res.ok) {
        setToast({ message: data.message || 'Purchase successful!', type: 'success' });
        // Remove from local state
        setFoods(prev => prev.filter(f => f.id !== selectedFood.id));
        setSelectedFood(null);
        setVoucherCode('');
      } else {
        setToast({ message: data.error || 'Failed to redeem voucher', type: 'error' });
      }
    } catch (err) {
      console.error('Purchase failed', err);
      setToast({ message: 'Failed to process purchase. Please try again.', type: 'error' });
    } finally {
      setPurchaseLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8f6] font-display text-slate-900">
      <Header userData={userData} onNavigate={onNavigate} />

      <main className="max-w-[1400px] mx-auto w-full p-6 lg:p-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-8 h-8 text-[#a8d61f]" />
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Marketplace</h1>
            </div>

            <div className="flex gap-2">
              <button className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 transition-colors">All Categories</button>
              <button className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 transition-colors">Near Me</button>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="w-10 h-10 border-4 border-slate-200 border-t-[#a8d61f] rounded-full animate-spin"></div>
            </div>
          ) : foods.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
              <Store className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-900 mb-2">No food listings yet</h3>
              <p className="text-slate-500 max-w-md mx-auto">Vendors haven't posted any surplus food in your area right now. Check back later!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {foods.map((food) => (
                <div key={food.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="h-48 bg-slate-100 relative">
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur text-xs font-bold px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      Free / Discounted
                    </div>
                    {/* Placeholder image based on category */}
                    <img
                      src={`https://source.unsplash.com/400x300/?${food.category.toLowerCase()},food`}
                      alt={food.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=300&fit=crop';
                      }}
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-slate-900 line-clamp-1">{food.name}</h3>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md">{food.category}</span>
                    </div>

                    <p className="text-slate-600 text-sm mb-4 line-clamp-2">{food.description || 'Delicious surplus food available for pickup.'}</p>

                    <div className="mb-4 bg-[#f7f8f6] py-2 px-3 rounded-xl border border-slate-100 flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-500">Price</span>
                      <span className="font-black text-[#a8d61f]">{food.price} EC</span>
                    </div>

                    <div className="space-y-2 mb-6">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Store className="w-4 h-4" />
                        <span>Qty: <span className="font-semibold text-slate-700">{food.quantity}</span></span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <MapPin className="w-4 h-4" />
                        <span className="truncate">{food.location || 'Local Vendor'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-amber-600 font-medium">
                        <Clock className="w-4 h-4" />
                        <span>Expires: {new Date(food.expiresAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedFood({ id: food.id, name: food.name, price: food.price })}
                      className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors"
                    >
                      Redeem with Voucher
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </main>

      {/* Purchase Modal */}
      <AnimatePresence>
        {selectedFood && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedFood(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl overflow-hidden"
            >
              <button
                onClick={() => setSelectedFood(null)}
                className="absolute top-6 right-6 p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="mb-6">
                <div className="w-14 h-14 bg-[#a8d61f]/20 text-[#a8d61f] rounded-2xl flex flex-col items-center justify-center mb-6">
                  <Tag className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">Redeem Voucher</h3>
                <p className="text-slate-500">
                  You are about to claim <span className="font-bold text-slate-700">{selectedFood.name}</span> for <span className="font-bold text-slate-700">{selectedFood.price} EC</span>.
                </p>
              </div>

              <form onSubmit={handlePurchase}>
                <div className="mb-8">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Voucher Code
                  </label>
                  <input
                    type="text"
                    required
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                    placeholder="e.g. A1B2C3D4"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#f7f8f6] focus:outline-none focus:ring-2 focus:ring-[#a8d61f]/50 focus:border-[#a8d61f] transition-all font-mono tracking-widest uppercase"
                  />
                </div>

                <button
                  type="submit"
                  disabled={purchaseLoading || !voucherCode}
                  className="w-full bg-[#a8d61f] text-slate-900 font-bold py-3.5 rounded-xl hover:bg-[#96c01c] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {purchaseLoading ? (
                    <div className="w-5 h-5 border-2 border-slate-900/20 border-t-slate-900 rounded-full animate-spin" />
                  ) : (
                    <span>Confirm Claim</span>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-white ${
              toast.type === 'success' ? 'bg-slate-900' : 'bg-red-500'
            }`}
          >
            {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#a8d61f]" />}
            <span className="font-bold">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Marketplace;
