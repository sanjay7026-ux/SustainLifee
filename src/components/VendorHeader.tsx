import React from 'react';
import { Leaf, Store, LogOut } from 'lucide-react';

interface VendorHeaderProps {
  onLogout: () => void;
}

const VendorHeader: React.FC<VendorHeaderProps> = ({ onLogout }) => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md px-6 lg:px-20 py-4">
      <div className="max-w-[1400px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-[#a8d61f]">
            <Leaf className="w-8 h-8 fill-current" />
            <h2 className="text-slate-900 text-xl font-extrabold tracking-tight">SustainLife</h2>
          </div>
          <div className="hidden sm:flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl border border-emerald-200">
            <Store className="w-4 h-4" />
            <span className="font-bold text-sm">Vendor Portal</span>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 transition-all duration-300 font-semibold text-sm cursor-pointer"
          id="vendor-logout-btn"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};

export default VendorHeader;
