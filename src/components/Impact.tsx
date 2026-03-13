import React from 'react';
import Header from './Header';
import { UserData } from '../types';
import { Globe, Target, Shield, HeartHandshake } from 'lucide-react';
import { motion } from 'framer-motion';

interface ImpactProps {
  userData: UserData;
  onNavigate: (page: string) => void;
}

const Impact: React.FC<ImpactProps> = ({ userData, onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#f7f8f6] font-display text-slate-900">
      <Header userData={userData} onNavigate={onNavigate} />

      <main className="max-w-[1400px] mx-auto w-full p-6 lg:p-10">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Globe className="w-8 h-8 text-blue-500" />
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Your Impact</h1>
              </div>
              <p className="text-slate-500 text-lg">Detailed breakdown of how your daily choices affect the world.</p>
            </div>
            <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 flex items-center gap-4">
               <div>
                  <p className="text-emerald-800 text-sm font-bold">Lifetime CO2 Saved</p>
                  <p className="text-3xl font-black text-emerald-600">42.5 kg</p>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
             {[
               { title: 'Meals Saved', value: '12', icon: <HeartHandshake className="text-rose-500" />, bg: 'bg-rose-50', border: 'border-rose-100' },
               { title: 'Water Conserved', value: '450 L', icon: <Shield className="text-sky-500" />, bg: 'bg-sky-50', border: 'border-sky-100' },
               { title: 'SDGs Unlocked', value: userData.unlockedSDGs.length.toString(), icon: <Target className="text-purple-500" />, bg: 'bg-purple-50', border: 'border-purple-100' },
               { title: 'Community Rank', value: 'Top 15%', icon: <Globe className="text-amber-500" />, bg: 'bg-amber-50', border: 'border-amber-100' }
             ].map((stat, i) => (
                <div key={i} className={`p-6 rounded-3xl ${stat.bg} ${stat.border} border`}>
                   <div className="mb-4">{stat.icon}</div>
                   <p className="text-2xl font-black mb-1">{stat.value}</p>
                   <p className="text-sm font-semibold opacity-70">{stat.title}</p>
                </div>
             ))}
          </div>

          <h2 className="text-2xl font-bold mb-6">UN Sustainable Development Goals</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                <div className="flex justify-between items-start mb-4 relative z-10">
                   <div>
                      <span className="text-xs font-black text-red-500 uppercase tracking-wider mb-2 block">SDG 1</span>
                      <h3 className="text-xl font-bold">No Poverty</h3>
                   </div>
                   <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">1</div>
                </div>
                <p className="text-slate-600 text-sm mb-6 relative z-10">End poverty in all its forms everywhere by ensuring all people have equal rights to economic resources.</p>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden relative z-10">
                   <div className="h-full bg-red-500 rounded-full" style={{ width: '40%' }}></div>
                </div>
                <p className="text-xs text-right mt-2 text-slate-500 font-medium font-mono relative z-10">40% Progress</p>
             </div>

             <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                <div className="flex justify-between items-start mb-4 relative z-10">
                   <div>
                      <span className="text-xs font-black text-amber-500 uppercase tracking-wider mb-2 block">SDG 2</span>
                      <h3 className="text-xl font-bold">Zero Hunger</h3>
                   </div>
                   <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">2</div>
                </div>
                <p className="text-slate-600 text-sm mb-6 relative z-10">End hunger, achieve food security and improved nutrition and promote sustainable agriculture.</p>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden relative z-10">
                   <div className="h-full bg-amber-500 rounded-full" style={{ width: '85%' }}></div>
                </div>
                <p className="text-xs text-right mt-2 text-slate-500 font-medium font-mono relative z-10">85% Progress</p>
             </div>
             
             <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                <div className="flex justify-between items-start mb-4 relative z-10">
                   <div>
                      <span className="text-xs font-black text-green-500 uppercase tracking-wider mb-2 block">SDG 3</span>
                      <h3 className="text-xl font-bold">Good Health & Well-being</h3>
                   </div>
                   <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">3</div>
                </div>
                <p className="text-slate-600 text-sm mb-6 relative z-10">Ensure healthy lives and promote well-being for all at all ages.</p>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden relative z-10">
                   <div className="h-full bg-green-500 rounded-full" style={{ width: userData.unlockedSDGs.includes(3) ? '100%' : '60%' }}></div>
                </div>
                <p className="text-xs text-right mt-2 text-slate-500 font-medium font-mono relative z-10">{userData.unlockedSDGs.includes(3) ? '100% Unlocked' : '60% Progress'}</p>
             </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Impact;
