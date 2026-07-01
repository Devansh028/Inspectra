import { Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Card } from '../components/Card.jsx';
import { api, errorMessage } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { motion } from 'framer-motion';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const run = async (query) => {
    if (!query) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/tools/search?q=${encodeURIComponent(query)}`);
      setResults(data.results);
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('q')) run(searchParams.get('q'));
  }, [searchParams]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSearchParams({ q });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">Global</p>
        <h1 className="text-2xl font-bold text-primary">Search</h1>
      </div>
      <Card noPadding>
        <form className="relative flex items-center p-2" onSubmit={handleSubmit}>
          <Search className="absolute left-5 text-secondary" size={18} />
          <input 
            className="w-full bg-transparent border-none outline-none text-sm text-primary placeholder:text-secondary/50 py-3 pl-12 pr-4" 
            value={q} 
            onChange={(e) => setQ(e.target.value)} 
            placeholder="Search projects, requests, scans, and reports..." 
          />
        </form>
      </Card>
      
      {loading && <div className="text-center py-10 text-secondary animate-pulse">Searching the platform...</div>}

      {!loading && results && (
        <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-4">
          {Object.entries(results).map(([type, items]) => (
            <Card key={type} title={<span className="capitalize">{type}</span>}>
              {items.length === 0 ? (
                <p className="text-xs text-secondary/50 italic py-2">No {type} found.</p>
              ) : (
                <div className="space-y-3">
                  {items.map((item) => (
                    <Link 
                      key={item._id} 
                      to={type === 'projects' ? `/projects/${item._id}` : '#'}
                      className="block p-3 rounded-md bg-surface border border-line hover:border-accent/50 hover:bg-surface/80 transition-all cursor-pointer"
                    >
                      <p className="font-semibold text-primary text-sm line-clamp-1 mb-1">{item.name || item.title || item.targetUrl || item.url}</p>
                      <p className="text-xs text-secondary line-clamp-2">{item.description || item.format || 'No description provided.'}</p>
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </motion.div>
  );
}
