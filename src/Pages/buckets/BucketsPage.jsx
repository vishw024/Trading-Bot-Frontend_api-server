import React, { useState, useEffect } from 'react';
import {
  Zap,
  TrendingUp,
  Shield,
  Target,
  AlertTriangle,
  Loader
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const RISK_UI_MAP = {
  high: { icon: Zap, color: 'text-orange-500', bg: 'bg-orange-50' },
  moderate: { icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-50' },
  low: { icon: Shield, color: 'text-green-500', bg: 'bg-green-50' }
};

const BucketsPage = ({ user }) => {
  const navigate = useNavigate();
  const [riskLevels, setRiskLevels] = useState([]);
  const [strategies, setStrategies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

  useEffect(() => {
    fetch(`${API_URL}/strategies`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
        return res.json();
      })
      .then(data => {
        setStrategies(data || []);

        // Map each strategy to a card object
        const mappedStrategies = (data || []).map(s => {
          let riskKey = s.risk_level?.toLowerCase();
          const ui = RISK_UI_MAP[riskKey] || {};
          return {
            ...ui,
            id: s.strategy_id,        // Use strategy_id as unique id
            strategy_id: s.strategy_id,
            strategyTitle: s.name,
            desc: s.description,
            risk_level: riskKey
          };
        });

        setRiskLevels(mappedStrategies);
        setLoading(false);
      })
      .catch(err => {
        console.error("Fetch Error:", err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleRiskSelect = (strategyId) => {
    const strategy = strategies.find(s => s.strategy_id === strategyId);

    if (!strategy) {
      console.error("Strategy not found for ID:", strategyId);
      return;
    }

    navigate('/stock-picker', {
      state: {
        strategyTitle: strategy.name,
        strategyId: strategy.strategy_id
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F3F6F8] text-slate-500">
        <Loader className="w-10 h-10 animate-spin text-green-600 mb-4" />
        <p>Loading Strategies...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F3F6F8] text-red-500">
        <AlertTriangle className="w-10 h-10 mb-4" />
        <p className="font-bold">Failed to load data</p>
        <p className="text-sm text-slate-400 mt-2">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-[#F3F6F8] min-h-screen p-4 sm:p-6 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Choose Your Investment Bucket</h1>
          <p className="text-slate-500 mt-1">AI-curated stock combinations tailored to your risk preferences</p>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Target className="w-5 h-5 text-slate-700" />
            <h2 className="font-bold text-slate-900">Investment Preference</h2>
          </div>

          {riskLevels.length === 0 ? (
            <div className="text-center py-10 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-300">
              <p>No compatible strategies found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {riskLevels.map(level => {
                const Icon = level.icon;
                return (
                  <button
                    key={level.strategy_id} // use unique strategy_id
                    onClick={() => handleRiskSelect(level.strategy_id)} // pass strategy_id
                    className={`relative p-5 rounded-xl border-2 text-left transition-all duration-200 flex flex-col h-full border-slate-100 hover:border-green-400 hover:shadow-md bg-white group`}
                  >
                    <div className="flex justify-between items-start w-full mb-3">
                      <div className={`p-2 rounded-lg ${level.bg} ${level.color}`}><Icon className="w-6 h-6" /></div>
                    </div>

                    <h3 className="font-bold text-slate-900 mb-1 group-hover:text-green-700">
                      {level.strategyTitle}
                    </h3>

                    <p className="text-xs text-slate-500 mb-4 line-clamp-2" title={level.desc}>
                      {level.desc.split('|')[0]}
                    </p>
                    <div className="mt-auto text-xs font-semibold text-green-600 text-right group-hover:underline">Click to Explore</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BucketsPage;