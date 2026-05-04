import { useState } from 'react';
import { INDIAN_CITIES, REGIONS } from '../data/indianCities';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin } from 'lucide-react';

export default function IndianCityGrid({ onSelect, selectedCity }) {
  const [region, setRegion] = useState('All');
  const [filter, setFilter] = useState('');

  const filtered = INDIAN_CITIES.filter((c) =>
    (region === 'All' || c.region === region) &&
    (c.name.toLowerCase().includes(filter.toLowerCase()) ||
     c.state.toLowerCase().includes(filter.toLowerCase()))
  );

  return (
    <div className="city-grid-container">
      <div className="region-scroller">
        <div className="region-tabs">
          {REGIONS.map((r) => (
            <button
              key={r}
              className={`region-tab ${region === r ? 'active' : ''}`}
              onClick={() => setRegion(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="city-search-box">
        <Search size={14} className="search-icon-inline" />
        <input
          className="city-filter"
          placeholder="Filter cities..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      <div className="city-items-scroll">
        <AnimatePresence mode="popLayout">
          {filtered.map((c) => (
            <motion.button
              key={c.name}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`city-item-card ${
                selectedCity?.toLowerCase() === c.name.toLowerCase() ? 'active' : ''
              }`}
              onClick={() => onSelect(c.name)}
            >
              <div className="city-card-main">
                <span className="city-card-icon">{c.icon}</span>
                <div className="city-card-info">
                  <div className="city-card-name">{c.name}</div>
                  <div className="city-card-state">
                    <MapPin size={10} /> {c.state}
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
        {filtered.length === 0 && (
          <div className="empty-cities">
            No matches for "{filter}"
          </div>
        )}
      </div>
    </div>
  );
}
