import React from 'react';
import Header from './Header';
import { UserData } from '../types';
import { Leaf, Award, TrendingUp, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

interface CommunityProps {
  userData: UserData;
  onNavigate: (page: string) => void;
}

const Community: React.FC<CommunityProps> = ({ userData, onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#f7f8f6] font-display text-slate-900">
      <Header userData={userData} onNavigate={onNavigate} />

      <main className="max-w-[1400px] mx-auto w-full p-6 lg:p-10">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3 mb-8">
            <Heart className="w-8 h-8 text-[#a8d61f]" />
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Community Hub</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
                <h2 className="text-xl font-bold mb-6">Recent Impact</h2>
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50">
                      <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                        <Leaf className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">Sarah just saved 2 meals</p>
                        <p className="text-sm text-slate-500">2 hours ago • Local Community</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
                 <h2 className="text-xl font-bold mb-6">Local Challenges</h2>
                 <div className="p-6 rounded-2xl bg-indigo-50 border border-indigo-100">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-indigo-900 text-lg">Zero Waste Week</h3>
                        <p className="text-indigo-700/80 text-sm mt-1">Join 124 others in the community</p>
                      </div>
                      <span className="bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full">Active</span>
                    </div>
                    <div className="w-full h-2 bg-indigo-200 rounded-full mb-2">
                       <div className="h-full bg-indigo-600 rounded-full" style={{ width: '65%' }}></div>
                    </div>
                    <p className="text-xs text-indigo-700 font-semibold mb-6">65% to community goal (1000kg CO2 saved)</p>
                    <button className="bg-indigo-600 text-white font-bold px-6 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors w-full">Join Challenge (Earn 200 EcoCoins)</button>
                 </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 mb-6">
                  <Award className="w-6 h-6 text-amber-500" />
                  <h2 className="text-xl font-bold">Leaderboard</h2>
                </div>
                
                <div className="space-y-5">
                  {[
                    { rank: 1, name: 'EcoWarrior99', coins: '14,200', change: 'up' },
                    { rank: 2, name: 'GreenLife', coins: '12,850', change: 'up' },
                    { rank: 3, name: 'SustainQueen', coins: '11,400', change: 'down' },
                    { rank: 4, name: 'Warrior (You)', coins: userData.ecoCoins.toLocaleString(), change: 'up', highlight: true },
                    { rank: 5, name: 'EarthSaver', coins: '4,100', change: 'same' }
                  ].map((user) => (
                    <div key={user.rank} className={`flex items-center justify-between p-3 rounded-xl ${user.highlight ? 'bg-amber-50 border border-amber-200' : ''}`}>
                      <div className="flex items-center gap-3">
                        <span className={`font-black w-6 text-center ${user.rank <= 3 ? 'text-amber-500' : 'text-slate-400'}`}>
                          #{user.rank}
                        </span>
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0"></div>
                        <span className={`font-semibold ${user.highlight ? 'text-amber-900' : 'text-slate-700'}`}>
                          {user.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{user.coins} EC</span>
                        {user.change === 'up' && <TrendingUp className="w-4 h-4 text-emerald-500" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Community;
