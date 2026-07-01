import { ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export function AuthLayout({ children }) {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-10 relative overflow-hidden">
      {/* Background glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-info/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="w-full max-w-md relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 flex flex-col items-center justify-center text-center gap-4"
        >
          <div className="rounded-2xl bg-gradient-to-br from-accent to-red-600 p-4 text-white shadow-glow">
            <ShieldCheck size={36} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Inspectra</h1>
            <p className="text-sm font-medium text-secondary mt-1">Enterprise Security Platform</p>
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass rounded-2xl p-8 border border-line bg-surface/60 shadow-glass backdrop-blur-xl"
        >
          {children}
        </motion.div>
      </div>
    </main>
  );
}
