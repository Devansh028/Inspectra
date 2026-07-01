import { motion } from 'framer-motion';

export function StatCard({ icon: Icon, label, value, tone = 'text-accent', delay = 0 }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.3, delay }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="glass rounded-xl p-5 border border-line bg-surface/40 hover:bg-surface/60 transition-colors shadow-glass"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-secondary">{label}</p>
          <p className="mt-1 text-3xl font-bold text-primary tracking-tight">{value}</p>
        </div>
        <div className={`rounded-lg bg-surface p-3 border border-line/50 shadow-inner ${tone}`}>
          <Icon size={24} />
        </div>
      </div>
    </motion.div>
  );
}
