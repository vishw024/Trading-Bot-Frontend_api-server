import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Settings, 
  Wallet, 
  AlertTriangle, 
  Activity, 
  Play,
  ArrowLeft,
  CheckCircle
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const BucketDetailPage = ({ user }) => {
  const navigate = useNavigate();
  const location = useLocation();

  console.log("BucketDetailPage Received State:", location.state);

  // Extract data safely
  const tickers = location.state?.tickers || [];
  const strategyTitle = location.state?.strategyTitle || null;

  // Form State
  const [formData, setFormData] = useState({
    user_id: user?.user_id || 0, 
    date: new Date().toISOString().split('T')[0],
    capital: 50000.0,
    capital_percent: 0.8,
    risk_reward_ratio: 1.5,
    max_positions: 15,
    max_loss_percent: 0.2,
    risk_apetite: 0.0,
    base_interval: '5min',
    place_multiple_target_orders: true,
    dynamic_risk_percents: true,
    allow_short_position: true,
    target_multiplier: 3
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [activeRun, setActiveRun] = useState(false);

  // Update max_positions when tickers load
  useEffect(() => {
    if (tickers.length > 0) {
        setFormData(prev => ({
            ...prev,
            max_positions: Math.max(prev.max_positions, tickers.length)
        }));
    }
  }, [tickers]);

  // 3. Safety Check: Update user_id if the user prop changes (e.g. on re-login)
  useEffect(() => {
    if (user?.user_id) {
        setFormData(prev => ({ ...prev, user_id: user.user_id }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: parseFloat(value) || 0
    }));
  };

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);

    if (formData.max_positions < tickers.length) {
      setError(`Max positions (${formData.max_positions}) cannot be less than selected tickers (${tickers.length})`);
      setLoading(false);
      return;
    }

    const payload = {
      user_id: parseInt(formData.user_id), // This will now send the dynamic ID
      date: formData.date,
      capital: parseFloat(formData.capital),
      capital_percent: parseFloat(formData.capital_percent),
      tickers: tickers,
      risk_reward_ratio: parseFloat(formData.risk_reward_ratio),
      max_positions: parseInt(formData.max_positions),
      max_loss_percent: parseFloat(formData.max_loss_percent),
      risk_apetite: parseFloat(formData.risk_apetite),
      base_interval: formData.base_interval,
      strategy: strategyTitle, 
      place_multiple_target_orders: formData.place_multiple_target_orders,
      dynamic_risk_percents: formData.dynamic_risk_percents,
      allow_short_position: formData.allow_short_position,
      target_multiplier: parseInt(formData.target_multiplier)
    };

    console.log("Sending Payload:", payload);

    try {
      const response = await fetch(`${API_URL}/run-config/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Failed to start configuration");

      setSuccess(true);
      setActiveRun(data.active_run);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!strategyTitle || tickers.length === 0) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-red-50 p-4">
              <div className="bg-white p-8 rounded-2xl shadow-lg border border-red-200 max-w-md text-center">
                  <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                  <h2 className="text-xl font-bold text-slate-900 mb-2">Data Missing</h2>
                  <p className="text-slate-500 mb-6">
                      The page did not receive the required data.
                  </p>
                  
                  <div className="bg-slate-100 p-4 rounded-lg text-left text-xs font-mono mb-6 overflow-auto">
                      <p><strong>Strategy:</strong> {String(strategyTitle)}</p>
                      <p><strong>Tickers:</strong> {tickers.length} selected</p>
                  </div>

                  <button 
                      onClick={() => navigate('/stock-picker')}
                      className="w-full py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700"
                  >
                      Go Back to Stock Picker
                  </button>
              </div>
          </div>
      );
  }

  return (
    <div className="bg-[#F3F6F8] min-h-screen p-4 sm:p-6 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="mb-8">
            <button 
                onClick={() => navigate(-1)} 
                className="flex items-center text-slate-500 hover:text-slate-700 mb-4 transition-colors"
            >
                <ArrowLeft className="w-4 h-4 mr-1" /> Back
            </button>
          <div className="flex justify-between items-start">
             <div>
                <h1 className="text-2xl font-bold text-slate-900">Configure Investment Bot</h1>
                <p className="text-slate-500 mt-1">Finalize parameters for your <strong>{strategyTitle}</strong> strategy.</p>
             </div>
             {/* Optional: Show User ID in UI for verification */}
             <div className="text-right">
                <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded">
                    Client ID: {formData.user_id}
                </span>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT COLUMN: Configuration Form */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Capital & Allocation */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 mb-4 text-slate-800 font-bold border-b border-slate-100 pb-2">
                <Wallet className="w-5 h-5 text-green-600" />
                <h2>Capital Allocation</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Total Capital (₹)</label>
                  <input 
                    type="number" name="capital" 
                    value={formData.capital} onChange={handleNumberChange}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Capital % Utilization</label>
                  <input 
                    type="number" step="0.1" max="1" min="0" name="capital_percent" 
                    value={formData.capital_percent} onChange={handleNumberChange}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Between 0.0 and 1.0</p>
                </div>
              </div>
            </div>

            {/* Risk Management */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 mb-4 text-slate-800 font-bold border-b border-slate-100 pb-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                <h2>Risk Parameters</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Risk/Reward Ratio</label>
                  <input 
                    type="number" step="0.1" name="risk_reward_ratio" 
                    value={formData.risk_reward_ratio} onChange={handleNumberChange}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-green-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Max Positions</label>
                  <input 
                    type="number" name="max_positions" 
                    value={formData.max_positions} onChange={handleNumberChange}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-green-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Must be &ge; {tickers.length} (selected tickers)</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Max Loss %</label>
                  <input 
                    type="number" step="0.01" name="max_loss_percent" 
                    value={formData.max_loss_percent} onChange={handleNumberChange}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-green-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Target Multiplier</label>
                  <input 
                    type="number" name="target_multiplier" 
                    value={formData.target_multiplier} onChange={handleNumberChange}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-green-500"
                  />
                </div>
              </div>
            </div>

            {/* Strategy Settings */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 mb-4 text-slate-800 font-bold border-b border-slate-100 pb-2">
                <Settings className="w-5 h-5 text-blue-500" />
                <h2>Execution Settings</h2>
              </div>
              
              <div className="mb-4">
                 <label className="block text-xs font-semibold text-slate-500 mb-1">Timeframe Interval</label>
                 <select 
                    name="base_interval" 
                    value={formData.base_interval} 
                    onChange={handleChange}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-green-500"
                 >
                    <option value="1min">1 Minute</option>
                    <option value="3min">3 Minutes</option>
                    <option value="5min">5 Minutes</option>
                    <option value="15min">15 Minutes</option>
                    <option value="1hour">1 Hour</option>
                 </select>
              </div>

              <div className="space-y-3">
                <label className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50 cursor-pointer hover:bg-slate-100">
                    <span className="text-sm font-medium text-slate-700">Dynamic Risk Percentages</span>
                    <input type="checkbox" name="dynamic_risk_percents" checked={formData.dynamic_risk_percents} onChange={handleChange} className="w-5 h-5 accent-green-600 rounded" />
                </label>
                <label className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50 cursor-pointer hover:bg-slate-100">
                    <span className="text-sm font-medium text-slate-700">Allow Short Positions</span>
                    <input type="checkbox" name="allow_short_position" checked={formData.allow_short_position} onChange={handleChange} className="w-5 h-5 accent-green-600 rounded" />
                </label>
                <label className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50 cursor-pointer hover:bg-slate-100">
                    <span className="text-sm font-medium text-slate-700">Multiple Target Orders</span>
                    <input type="checkbox" name="place_multiple_target_orders" checked={formData.place_multiple_target_orders} onChange={handleChange} className="w-5 h-5 accent-green-600 rounded" />
                </label>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Summary & Action */}
          <div className="space-y-6">
            
            {/* Strategy Summary Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <div className="flex items-center gap-2 mb-4 text-slate-800 font-bold">
                    <Activity className="w-5 h-5 text-purple-500" />
                    <h2>Strategy Summary</h2>
                </div>
                
                <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Strategy</span>
                        <span className="font-semibold text-slate-800">{strategyTitle}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Selected Stocks</span>
                        <span className="font-semibold text-slate-800">{tickers.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Execution Date</span>
                        <span className="font-semibold text-slate-800">{formData.date}</span>
                    </div>
                </div>

                <div className="mb-4">
                    <p className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Target Assets</p>
                    <div className="flex flex-wrap gap-2">
                        {tickers.map(t => (
                            <span key={t} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded">
                                {t}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Estimated Stats */}
            <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-lg">
                <h3 className="text-slate-400 text-sm font-medium mb-4">Estimated Allocation</h3>
                <div className="mb-6">
                    <div className="text-3xl font-bold">₹ {(formData.capital * formData.capital_percent).toLocaleString()}</div>
                    <div className="text-slate-400 text-xs mt-1">Total Deployable Capital</div>
                </div>
                <div className="grid grid-cols-2 gap-4 border-t border-slate-700 pt-4">
                     <div>
                        <div className="text-lg font-bold">₹ {tickers.length > 0 ? ((formData.capital * formData.capital_percent) / tickers.length).toFixed(0) : 0}</div>
                        <div className="text-slate-400 text-[10px]">Avg per Stock</div>
                     </div>
                     <div>
                        <div className="text-lg font-bold">{formData.base_interval}</div>
                        <div className="text-slate-400 text-[10px]">Timeframe</div>
                     </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
                {error && (
                    <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-200 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                        {error}
                    </div>
                )}
                
                {success ? (
                    <div className="p-4 bg-green-50 text-green-700 rounded-xl border border-green-200 flex flex-col items-center text-center gap-2">
                        <CheckCircle className="w-8 h-8 text-green-600" />
                        <span className="font-bold">Configuration Started!</span>
                        <span className="text-sm">The bot is now initializing with your parameters.</span>
                    </div>
                ) : (
                    <button 
                        onClick={handleSubmit}
                        disabled={loading || activeRun}
                        className={`w-full py-4 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-all
                            ${loading 
                                ? 'bg-slate-400 cursor-not-allowed' 
                                : 'bg-green-600 hover:bg-green-700 hover:shadow-green-200 active:scale-95'
                            }`}
                    >
                        {loading ? (
                            <>Processing...</>
                        ) : (
                            <>
                                <Play className="w-5 h-5 fill-current" />
                                Start Investment Bot
                            </>
                        )}
                    </button>
                )}
                
                <p className="text-center text-xs text-slate-400 px-4">
                    By clicking start, you authorize the algorithm to place orders based on the defined risk parameters.
                </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default BucketDetailPage;