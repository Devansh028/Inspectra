import { motion } from 'framer-motion';

export function Card({ title, action, children, className = '', noPadding = false }) {
  return (
    <motion.section 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`glass rounded-xl border border-line bg-surface/40 shadow-glass overflow-hidden flex flex-col ${className}`}
    >
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-line/50 px-5 py-4 bg-panel/30">
          {title && <h2 className="text-sm font-semibold text-primary tracking-wide">{title}</h2>}
          {action && <div className="flex-shrink-0">{action}</div>}
        </div>
      )}
      <div className={`flex-1 flex flex-col min-h-0 ${noPadding ? '' : 'p-5'}`}>
        {children}
      </div>
    </motion.section>
  );
}
