import React from 'react';
import { motion } from 'motion/react';
import { Leaf, User, Store, ArrowRight, Sparkles } from 'lucide-react';

interface LoginPageProps {
  onSelectRole: (role: 'user' | 'vendor') => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onSelectRole }) => {
  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950">
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ x: [0, 60, 0], y: [0, -40, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[120px]"
        />
        <motion.div
          animate={{ x: [0, -50, 0], y: [0, 50, 0], scale: [1, 1.3, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-lime-400/10 blur-[120px]"
        />
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -30, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[40%] left-[50%] w-[300px] h-[300px] rounded-full bg-teal-500/8 blur-[100px]"
        />
      </div>

      {/* Subtle grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative z-10 w-full max-w-5xl mx-auto px-6 py-12">
        {/* Logo & Title */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#a8d61f] to-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Leaf className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-black text-white tracking-tight">
              Sustain<span className="text-[#a8d61f]">Life</span>
            </h1>
          </div>
          <p className="text-slate-400 text-lg max-w-md mx-auto leading-relaxed">
            Join the movement. Reduce waste, earn rewards, and make a real impact on the planet.
          </p>
        </motion.div>

        {/* Role Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* User Card */}
          <motion.button
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            whileHover={{ y: -8, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectRole('user')}
            className="group relative rounded-3xl p-[1px] bg-gradient-to-br from-white/20 via-white/5 to-transparent cursor-pointer text-left"
            id="login-user-card"
          >
            <div className="rounded-3xl bg-white/[0.06] backdrop-blur-xl p-8 h-full border border-white/[0.08] transition-all duration-500 group-hover:bg-white/[0.1] group-hover:border-white/[0.15]">
              {/* Icon */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow duration-500">
                <User className="w-8 h-8 text-white" />
              </div>

              {/* Content */}
              <h2 className="text-2xl font-bold text-white mb-3">I'm a User</h2>
              <p className="text-slate-400 leading-relaxed mb-8">
                Track your sustainable habits, earn EcoCoins, and see your impact on the UN Sustainable Development Goals.
              </p>

              {/* CTA */}
              <div className="flex items-center gap-2 text-sky-400 font-semibold group-hover:gap-4 transition-all duration-300">
                <span>Continue as User</span>
                <ArrowRight className="w-5 h-5" />
              </div>

              {/* Hover glow */}
              <div className="absolute inset-0 rounded-3xl bg-sky-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            </div>
          </motion.button>

          {/* Vendor Card */}
          <motion.button
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            whileHover={{ y: -8, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectRole('vendor')}
            className="group relative rounded-3xl p-[1px] bg-gradient-to-br from-white/20 via-white/5 to-transparent cursor-pointer text-left"
            id="login-vendor-card"
          >
            <div className="rounded-3xl bg-white/[0.06] backdrop-blur-xl p-8 h-full border border-white/[0.08] transition-all duration-500 group-hover:bg-white/[0.1] group-hover:border-white/[0.15]">
              {/* Icon */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#a8d61f] to-emerald-600 flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-shadow duration-500">
                <Store className="w-8 h-8 text-white" />
              </div>

              {/* Content */}
              <h2 className="text-2xl font-bold text-white mb-3">I'm a Local Vendor</h2>
              <p className="text-slate-400 leading-relaxed mb-8">
                List your leftover food, reduce waste from your business, and connect with the local community.
              </p>

              {/* Badge */}
              <div className="absolute top-6 right-6">
                <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-xs font-semibold text-emerald-400">New</span>
                </div>
              </div>

              {/* CTA */}
              <div className="flex items-center gap-2 text-[#a8d61f] font-semibold group-hover:gap-4 transition-all duration-300">
                <span>Continue as Vendor</span>
                <ArrowRight className="w-5 h-5" />
              </div>

              {/* Hover glow */}
              <div className="absolute inset-0 rounded-3xl bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            </div>
          </motion.button>
        </div>

        {/* Footer text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center text-slate-600 text-sm mt-12"
        >
          By continuing, you agree to SustainLife's Terms of Service and Privacy Policy.
        </motion.p>
      </div>
    </div>
  );
};

export default LoginPage;
