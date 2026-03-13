import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus, Package, Clock, MapPin, Tag, Utensils, CheckCircle2,
  Trash2, Apple, Coffee, Sandwich, Salad, X
} from 'lucide-react';
import VendorHeader from './VendorHeader';

interface FoodItem {
  id: string;
  name: string;
  quantity: string;
  category: string;
  expiresAt: string;
  location: string;
  description: string;
  createdAt: string;
  price: number;
}

interface VendorDashboardProps {
  onLogout: () => void;
}

const CATEGORIES = [
  { value: 'cooked-meals', label: 'Cooked Meals', icon: Utensils, color: 'text-orange-500 bg-orange-50 border-orange-200' },
  { value: 'baked-goods', label: 'Baked Goods', icon: Coffee, color: 'text-amber-600 bg-amber-50 border-amber-200' },
  { value: 'fresh-produce', label: 'Fresh Produce', icon: Apple, color: 'text-green-600 bg-green-50 border-green-200' },
  { value: 'packaged-food', label: 'Packaged Food', icon: Package, color: 'text-blue-500 bg-blue-50 border-blue-200' },
  { value: 'sandwiches', label: 'Sandwiches & Wraps', icon: Sandwich, color: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
  { value: 'salads', label: 'Salads & Bowls', icon: Salad, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
];

const VendorDashboard: React.FC<VendorDashboardProps> = ({ onLogout }) => {
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState('cooked-meals');
  const [expiresAt, setExpiresAt] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('0');
  const [vendorCoins, setVendorCoins] = useState(0);

  const fetchFoods = async () => {
    try {
      const res = await fetch('/api/vendor/foods');
      const data = await res.json();
      setFoods(data);
    } catch (err) {
      console.error('Failed to fetch foods', err);
    }
  };

  const fetchVendorStats = async () => {
    try {
      const res = await fetch('/api/vendor/stats');
      const data = await res.json();
      setVendorCoins(data.eco_coins);
    } catch (err) {
      console.error('Failed to fetch stats', err);
    }
  };

  useEffect(() => {
    fetchFoods();
    fetchVendorStats();
  }, []);

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const resetForm = () => {
    setName('');
    setQuantity('');
    setCategory('cooked-meals');
    setExpiresAt('');
    setLocation('');
    setDescription('');
    setPrice('0');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/vendor/food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, quantity, category, expiresAt, location, description, price }),
      });
      if (res.ok) {
        showToastMsg('🎉 Food item added successfully!');
        resetForm();
        setShowForm(false);
        fetchFoods();
      }
    } catch (err) {
      console.error('Failed to add food', err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/vendor/food/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToastMsg('Item removed');
        fetchFoods();
      }
    } catch (err) {
      console.error('Failed to delete food', err);
    }
  };

  const getCategoryInfo = (catValue: string) => {
    return CATEGORIES.find(c => c.value === catValue) || CATEGORIES[0];
  };

  return (
    <div className="min-h-screen bg-[#f7f8f6] font-display text-slate-900">
      <VendorHeader onLogout={onLogout} />

      <main className="max-w-[1400px] mx-auto w-full p-6 lg:p-10">
        {/* Hero */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight"
            >
              Vendor <span className="text-[#a8d61f]">Portal</span>
            </motion.h1>
            <p className="text-slate-500 text-lg mt-2">
              List your leftover food and help reduce waste in your community.
            </p>
          </div>

          {/* Stats cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex gap-4"
          >
            <div className="bg-white rounded-2xl border border-slate-200 px-6 py-4 shadow-sm">
              <p className="text-sm text-slate-500 font-medium">Active Listings</p>
              <p className="text-3xl font-black text-slate-900">{foods.length}</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 px-6 py-4 shadow-sm">
              <p className="text-sm text-slate-500 font-medium">Meals Saved</p>
              <p className="text-3xl font-black text-[#a8d61f]">{foods.length * 3}</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 px-6 py-4 shadow-sm">
              <p className="text-sm text-slate-500 font-medium">EcoCoins Earned</p>
              <p className="text-3xl font-black text-[#a8d61f]">{vendorCoins.toLocaleString()}</p>
            </div>
          </motion.div>
        </div>

        {/* Add Food Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <button
            onClick={() => setShowForm(!showForm)}
            className="group flex items-center gap-3 bg-gradient-to-r from-[#a8d61f] to-emerald-500 text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            id="add-food-btn"
          >
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
            <span>Add Leftover Food</span>
          </button>
        </motion.div>

        {/* Add Food Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 32 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="overflow-hidden"
            >
              <form
                onSubmit={handleSubmit}
                className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm"
                id="add-food-form"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-slate-900">Add Leftover Food Item</h2>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Food Name */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      <Utensils className="w-4 h-4 inline mr-1.5 text-slate-400" />
                      Food Name *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Vegetable Biryani"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#f7f8f6] focus:outline-none focus:ring-2 focus:ring-[#a8d61f]/50 focus:border-[#a8d61f] transition-all text-sm"
                      id="food-name-input"
                    />
                  </div>

                  {/* Quantity */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      <Package className="w-4 h-4 inline mr-1.5 text-slate-400" />
                      Quantity *
                    </label>
                    <input
                      type="text"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="e.g. 5 servings, 2kg"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#f7f8f6] focus:outline-none focus:ring-2 focus:ring-[#a8d61f]/50 focus:border-[#a8d61f] transition-all text-sm"
                      id="food-quantity-input"
                    />
                  </div>

                  {/* Price */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      <Tag className="w-4 h-4 inline mr-1.5 text-slate-400" />
                      Price (EcoCoins) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="e.g. 150"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#f7f8f6] focus:outline-none focus:ring-2 focus:ring-[#a8d61f]/50 focus:border-[#a8d61f] transition-all text-sm"
                      id="food-price-input"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      <Tag className="w-4 h-4 inline mr-1.5 text-slate-400" />
                      Category *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        const isSelected = category === cat.value;
                        return (
                          <button
                            key={cat.value}
                            type="button"
                            onClick={() => setCategory(cat.value)}
                            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#a8d61f]/10 border-[#a8d61f] text-[#6d8c0f] ring-2 ring-[#a8d61f]/20'
                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="truncate">{cat.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Expires At */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      <Clock className="w-4 h-4 inline mr-1.5 text-slate-400" />
                      Best Before *
                    </label>
                    <input
                      type="datetime-local"
                      value={expiresAt}
                      onChange={(e) => setExpiresAt(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#f7f8f6] focus:outline-none focus:ring-2 focus:ring-[#a8d61f]/50 focus:border-[#a8d61f] transition-all text-sm"
                      id="food-expires-input"
                    />
                  </div>

                  {/* Pickup Location */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      <MapPin className="w-4 h-4 inline mr-1.5 text-slate-400" />
                      Pickup Location *
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. 123 Green Street, Shop #4"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#f7f8f6] focus:outline-none focus:ring-2 focus:ring-[#a8d61f]/50 focus:border-[#a8d61f] transition-all text-sm"
                      id="food-location-input"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Additional Notes
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Any dietary info, allergens, cooking method…"
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#f7f8f6] focus:outline-none focus:ring-2 focus:ring-[#a8d61f]/50 focus:border-[#a8d61f] transition-all text-sm resize-none"
                      id="food-description-input"
                    />
                  </div>
                </div>

                {/* Submit */}
                <div className="mt-8 flex justify-end">
                  <button
                    type="submit"
                    className="flex items-center gap-2 bg-gradient-to-r from-[#a8d61f] to-emerald-500 text-white font-bold px-8 py-3 rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                    id="submit-food-btn"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Add Food Item</span>
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Food Listings */}
        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            Your Listings
            {foods.length > 0 && (
              <span className="text-sm font-medium text-slate-400 ml-2">({foods.length} items)</span>
            )}
          </h2>

          {foods.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-3xl border border-dashed border-slate-300 p-16 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-400 mb-1">No food listed yet</h3>
              <p className="text-slate-400 text-sm">
                Click "Add Leftover Food" above to start reducing waste!
              </p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {foods.map((food, index) => {
                  const catInfo = getCategoryInfo(food.category);
                  const CatIcon = catInfo.icon;
                  const isExpired = new Date(food.expiresAt) < new Date();
                  return (
                    <motion.div
                      key={food.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: index * 0.05 }}
                      className={`group bg-white rounded-2xl border shadow-sm overflow-hidden transition-all hover:shadow-md ${
                        isExpired ? 'border-red-200 bg-red-50/30' : 'border-slate-200'
                      }`}
                    >
                      {/* Category color strip */}
                      <div className={`h-1.5 w-full ${isExpired ? 'bg-red-400' : 'bg-gradient-to-r from-[#a8d61f] to-emerald-400'}`} />

                      <div className="p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${catInfo.color}`}>
                              <CatIcon className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="font-bold text-slate-900 leading-tight">{food.name}</h3>
                              <span className="text-xs text-slate-400 font-medium">{catInfo.label}</span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDelete(food.id)}
                            className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="space-y-2 text-sm text-slate-600">
                          <div className="flex items-center gap-2">
                            <Package className="w-3.5 h-3.5 text-slate-400" />
                            <span>{food.quantity}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className={`w-3.5 h-3.5 ${isExpired ? 'text-red-400' : 'text-slate-400'}`} />
                            <span className={isExpired ? 'text-red-500 font-medium' : ''}>
                              {isExpired ? 'Expired' : 'Best before'}: {new Date(food.expiresAt).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span className="truncate">{food.location}</span>
                          </div>
                        </div>

                        {food.description && (
                          <p className="mt-3 text-xs text-slate-400 bg-slate-50 rounded-lg px-3 py-2">
                            {food.description}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3"
          >
            <CheckCircle2 className="w-5 h-5 text-[#a8d61f]" />
            <span className="font-bold">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VendorDashboard;
