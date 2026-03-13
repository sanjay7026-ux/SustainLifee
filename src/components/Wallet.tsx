import React, { useState } from 'react';
import Header from './Header';
import { UserData } from '../types';
import { Wallet as WalletIcon, ArrowRightLeft, Gift, Ticket, Coffee, TreePine, Plus, X } from 'lucide-react';
import { motion } from 'framer-motion';

interface WalletProps {
  userData: UserData;
  onNavigate: (page: string) => void;
}

interface PurchaseItem {
  id: number;
  food_name: string;
  price: number;
  created_at: string;
}

const Wallet: React.FC<WalletProps> = ({ userData, onNavigate }) => {
  const [localEcoCoins, setLocalEcoCoins] = useState(userData.ecoCoins);
  const [dummyMoney, setDummyMoney] = useState(0);
  const [activeForm, setActiveForm] = useState<'transfer' | 'add' | 'redeem' | null>(null);
  const [transferAmount, setTransferAmount] = useState('');
  const [addAmount, setAddAmount] = useState('');
  const [redeemAmount, setRedeemAmount] = useState('');
  const [generatedVoucher, setGeneratedVoucher] = useState<string | null>(null);
  const [history, setHistory] = useState<PurchaseItem[]>([]);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error('Failed to fetch history', err);
    }
  };

  React.useEffect(() => {
    fetchHistory();
  }, []);

  const formatCurrency = (coins: number) => `Rs.${(coins / 100).toFixed(2)}`;
  const formatMoney = (amount: number) => `Rs. ${amount.toFixed(2)}`;

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const amountToTransfer = parseInt(transferAmount);
    if (isNaN(amountToTransfer) || amountToTransfer <= 0) return;
    if (amountToTransfer > localEcoCoins) {
        alert("Insufficient EcoCoins!");
        return;
    }
    
    // Conversion rate: 100 EC = 1 Rs
    const moneyGained = amountToTransfer / 100;
    setLocalEcoCoins(prev => prev - amountToTransfer);
    setDummyMoney(prev => prev + moneyGained);
    setTransferAmount('');
    setActiveForm(null);
  };

  const handleAddMoney = (e: React.FormEvent) => {
    e.preventDefault();
    const amountToAdd = parseFloat(addAmount);
    if (isNaN(amountToAdd) || amountToAdd <= 0) return;
    setDummyMoney(prev => prev + amountToAdd);
    setAddAmount('');
    setActiveForm(null);
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(redeemAmount);
    if (isNaN(amount) || amount <= 0 || amount > localEcoCoins) return;

    setLocalEcoCoins(prev => prev - amount);
    // Generate an 8-character alphanumeric string
    const code = Math.random().toString(36).substring(2, 10).toUpperCase();

    // Store voucher in backend
    try {
      await fetch('/api/vouchers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, amount })
      });
    } catch (err) {
      console.error("Failed to register voucher", err);
    }

    setGeneratedVoucher(code);
    setRedeemAmount('');
  };

  return (
    <div className="min-h-screen bg-[#f7f8f6] font-display text-slate-900">
      <Header userData={userData} onNavigate={onNavigate} />

      <main className="max-w-[1400px] mx-auto w-full p-6 lg:p-10">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3 mb-8">
            <WalletIcon className="w-8 h-8 text-[#a8d61f]" />
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Wallet & Rewards</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Balance Cards Group */}
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* EcoCoins Card */}
              <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl flex flex-col justify-between">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-[#a8d61f]/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
                 
                 <div>
                   <p className="text-slate-400 font-medium mb-2 relative z-10">Total Balance</p>
                   <h2 className="text-4xl lg:text-5xl font-black mb-1 relative z-10">{localEcoCoins.toLocaleString()} <span className="text-2xl text-[#a8d61f]">EC</span></h2>
                   <p className="text-slate-300 font-medium mb-8 relative z-10">≈ {formatCurrency(localEcoCoins)}</p>
                 </div>
                 
                 <div className="flex flex-wrap gap-3 relative z-10">
                    <button 
                      onClick={() => setActiveForm('redeem')}
                      className="bg-[#a8d61f] text-slate-900 font-bold px-4 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-[#97c11b] transition-colors flex-1 min-w-[120px]"
                    >
                       <Gift className="w-5 h-5 flex-shrink-0" /> <span className="hidden sm:inline">Redeem</span>
                    </button>
                    <button 
                      onClick={() => setActiveForm('transfer')}
                      className="bg-white/10 text-white font-bold px-4 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-white/20 transition-colors flex-1 min-w-[120px]"
                    >
                       <ArrowRightLeft className="w-5 h-5 flex-shrink-0" /> <span className="hidden sm:inline">Transfer</span>
                    </button>
                 </div>
              </div>

              {/* Real Money Card */}
              <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm relative overflow-hidden flex flex-col justify-between">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
                 
                 <div>
                   <p className="text-slate-500 font-medium mb-2 relative z-10">Real Money Balance</p>
                   <h2 className="text-4xl lg:text-5xl font-black mb-1 text-slate-900 relative z-10">{formatMoney(dummyMoney)}</h2>
                   <p className="text-slate-400 font-medium mb-8 relative z-10">Available to withdraw/spend</p>
                 </div>
                 
                 <div className="flex gap-4 relative z-10">
                    <button 
                      onClick={() => setActiveForm('add')}
                      className="bg-emerald-500 text-white font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-emerald-600 transition-colors w-full"
                    >
                       <Plus className="w-5 h-5" /> Add Money
                    </button>
                 </div>
              </div>
            </div>

            {/* Next Reward */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col justify-center">
               <h3 className="font-bold text-slate-900 mb-4">Next Milestone</h3>
               <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                     <Ticket className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                     <p className="font-bold text-lg">Rs. 50 Store Credit</p>
                     <p className="text-slate-500 text-sm">5,000 EcoCoins</p>
                  </div>
               </div>
               <div className="w-full h-2 bg-slate-100 rounded-full mb-3 overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.min(100, (localEcoCoins / 5000) * 100)}%` }}></div>
               </div>
               <p className="text-xs font-semibold text-slate-500 text-right">{((localEcoCoins / 5000) * 100).toFixed(1)}%</p>
            </div>
          </div>

          {/* Action Forms */}
          {activeForm && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-8"
            >
              <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-md relative overflow-hidden">
                <button 
                  onClick={() => {
                    setActiveForm(null);
                    setGeneratedVoucher(null);
                  }}
                  className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition-colors bg-slate-100 p-2 rounded-full hover:bg-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
                
                {activeForm === 'transfer' && (
                  <form onSubmit={handleTransfer} className="max-w-xl">
                    <h3 className="text-2xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                      <ArrowRightLeft className="w-6 h-6 text-[#a8d61f]" /> Transfer EcoCoins
                    </h3>
                    <p className="text-slate-500 mb-6">Convert your EcoCoins to real money at a rate of 100 EC = Rs. 1.</p>
                    
                    <div className="mb-6">
                      <label className="block text-sm font-bold text-slate-700 mb-2">Amount to Transfer (EC)</label>
                      <div className="relative">
                        <input 
                          type="number"
                          min="100"
                          step="100"
                          max={localEcoCoins}
                          value={transferAmount}
                          onChange={(e) => setTransferAmount(e.target.value)}
                          placeholder={`Max available: ${localEcoCoins}`}
                          className="w-full px-5 py-4 rounded-xl border-2 border-slate-200 focus:outline-none focus:ring-4 focus:ring-[#a8d61f]/20 focus:border-[#a8d61f] font-bold text-lg text-slate-900"
                          required
                        />
                        <button 
                          type="button"
                          onClick={() => setTransferAmount(localEcoCoins.toString())}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#a8d61f] bg-[#f7f8f6] px-3 py-1.5 rounded-lg hover:bg-slate-100"
                        >
                          MAX
                        </button>
                      </div>
                      
                      {transferAmount && !isNaN(parseInt(transferAmount)) && parseInt(transferAmount) > 0 && parseInt(transferAmount) <= localEcoCoins && (
                        <div className="mt-4 p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-between">
                          <span className="text-emerald-700 font-medium">You will receive:</span>
                          <span className="text-emerald-700 font-bold text-lg">Rs. {(parseInt(transferAmount) / 100).toFixed(2)}</span>
                        </div>
                      )}
                      {transferAmount && parseInt(transferAmount) > localEcoCoins && (
                        <p className="text-sm text-red-500 mt-2 font-medium">Insufficient EcoCoins.</p>
                      )}
                    </div>
                    
                    <button 
                      type="submit"
                      disabled={!transferAmount || isNaN(parseInt(transferAmount)) || parseInt(transferAmount) <= 0 || parseInt(transferAmount) > localEcoCoins}
                      className="bg-slate-900 text-white font-bold px-8 py-4 rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      Confirm Transfer
                    </button>
                  </form>
                )}

                {activeForm === 'add' && (
                  <form onSubmit={handleAddMoney} className="max-w-xl">
                    <h3 className="text-2xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                      <Plus className="w-6 h-6 text-emerald-500" /> Add Money
                    </h3>
                    <p className="text-slate-500 mb-6">Deposit funds into your wallet to use across the platform.</p>
                    
                    <div className="mb-6">
                      <label className="block text-sm font-bold text-slate-700 mb-2">Amount to Add (Rs.)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-lg">Rs.</span>
                        <input 
                          type="number"
                          min="1"
                          step="1"
                          value={addAmount}
                          onChange={(e) => setAddAmount(e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-12 pr-5 py-4 rounded-xl border-2 border-slate-200 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold text-lg text-slate-900"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="flex gap-3 mb-6">
                      {[100, 500, 1000].map(amt => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setAddAmount(amt.toString())}
                          className="flex-1 bg-slate-50 border border-slate-200 text-slate-600 font-bold py-2 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors"
                        >
                          +Rs. {amt}
                        </button>
                      ))}
                    </div>
                    
                    <button 
                      type="submit"
                      disabled={!addAmount || isNaN(parseFloat(addAmount)) || parseFloat(addAmount) <= 0}
                      className="bg-emerald-500 text-white font-bold px-8 py-4 rounded-xl hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      Deposit Funds
                    </button>
                  </form>
                )}

                {activeForm === 'redeem' && (
                  <div className="max-w-xl">
                    <h3 className="text-2xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                      <Gift className="w-6 h-6 text-[#a8d61f]" /> Redeem Voucher
                    </h3>
                    <p className="text-slate-500 mb-6">Exchange your EcoCoins for an alphanumeric voucher you can use at partnered vendors.</p>
                    
                    {!generatedVoucher ? (
                      <form onSubmit={handleRedeem}>
                        <div className="mb-6">
                          <label className="block text-sm font-bold text-slate-700 mb-2">EcoCoins to Redeem</label>
                          <div className="relative">
                            <input 
                              type="number"
                              min="1"
                              step="1"
                              max={localEcoCoins}
                              value={redeemAmount}
                              onChange={(e) => setRedeemAmount(e.target.value)}
                              placeholder={`Max available: ${localEcoCoins}`}
                              className="w-full px-5 py-4 rounded-xl border-2 border-slate-200 focus:outline-none focus:ring-4 focus:ring-[#a8d61f]/20 focus:border-[#a8d61f] font-bold text-lg text-slate-900"
                              required
                            />
                            <button 
                              type="button"
                              onClick={() => setRedeemAmount(localEcoCoins.toString())}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#a8d61f] bg-[#f7f8f6] px-3 py-1.5 rounded-lg hover:bg-slate-100"
                            >
                              MAX
                            </button>
                          </div>
                          {redeemAmount && parseInt(redeemAmount) > localEcoCoins && (
                            <p className="text-sm text-red-500 mt-2 font-medium">Insufficient EcoCoins.</p>
                          )}
                        </div>
                        
                        <button 
                          type="submit"
                          disabled={!redeemAmount || isNaN(parseInt(redeemAmount)) || parseInt(redeemAmount) <= 0 || parseInt(redeemAmount) > localEcoCoins}
                          className="bg-[#a8d61f] text-slate-900 font-bold px-8 py-4 rounded-xl hover:bg-[#97c11b] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          Generate Voucher
                        </button>
                      </form>
                    ) : (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-8 bg-slate-900 rounded-2xl text-center border-4 border-[#a8d61f]/30 relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#a8d61f]/20 rounded-full blur-2xl -mr-10 -mt-10"></div>
                        <p className="text-[#a8d61f] font-bold mb-2 relative z-10">Your Vendor Voucher Code</p>
                        <div className="bg-slate-800 py-4 px-6 rounded-xl inline-block mb-4 relative z-10">
                          <h2 className="text-4xl font-mono font-black text-white tracking-[0.2em]">{generatedVoucher}</h2>
                        </div>
                        <p className="text-slate-400 text-sm relative z-10 max-w-sm mx-auto">Show this code to local vendors to claim your sustainable products or discounts!</p>
                        <button 
                          onClick={() => {
                            setGeneratedVoucher(null);
                            setActiveForm(null);
                          }}
                          className="mt-6 bg-white/10 text-white font-bold px-6 py-2 rounded-lg hover:bg-white/20 transition-colors text-sm"
                        >
                          Close
                        </button>
                      </motion.div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Transaction History Section */}
          <h2 className="text-2xl font-bold mb-6">Transaction History</h2>
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm mb-12">
            {history.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No purchases yet. Generate a voucher and visit the marketplace!</p>
            ) : (
              <div className="space-y-4">
                {history.map((purchase) => (
                  <div key={purchase.id} className="flex items-center justify-between p-4 bg-[#f7f8f6] rounded-2xl border border-slate-100">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900">{purchase.food_name}</span>
                      <span className="text-sm text-slate-500">{new Date(purchase.created_at).toLocaleString()}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-[#a8d61f]">- {purchase.price} EC</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <h2 className="text-2xl font-bold mb-6">Available Rewards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             {[
               { title: 'Free Coffee', cost: '1,500 EC', icon: <Coffee className="w-8 h-8 text-amber-700" />, bg: 'bg-amber-50' },
               { title: 'Plant a Real Tree', cost: '3,000 EC', icon: <TreePine className="w-8 h-8 text-emerald-700" />, bg: 'bg-emerald-50' },
               { title: 'Rs. 100 Transit Pass', cost: '10,000 EC', icon: <Ticket className="w-8 h-8 text-indigo-700" />, bg: 'bg-indigo-50' }
             ].map((reward, i) => (
                <div key={i} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                   <div className={`w-16 h-16 rounded-2xl ${reward.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                      {reward.icon}
                   </div>
                   <h3 className="font-bold text-lg text-slate-900 mb-1">{reward.title}</h3>
                   <p className="text-[#a8d61f] font-bold">{reward.cost}</p>
                </div>
             ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Wallet;
