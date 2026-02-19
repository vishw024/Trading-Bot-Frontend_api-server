import React, { useState, useEffect } from 'react';
import { Key, X, Copy, CheckCircle, Loader2, AlertCircle, Clock, Trash2, History } from 'lucide-react';
import Button from '../ui/Button';

const TokenModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // State for Token History
  const [tokenHistory, setTokenHistory] = useState([]);
  const [copiedId, setCopiedId] = useState(null); // Track which specific token was copied

  const [formData, setFormData] = useState({
    api_key: '',
    api_secret: '',
    userid: '',
    password: '',
    totp_secret: ''
  });

  const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

  // Load token history on mount
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('broker_token_history');
      if (storedHistory) {
        setTokenHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error("Failed to parse token history", e);
    }
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Clear ALL tokens
  const handleClearAll = () => {
    localStorage.removeItem('broker_token_history');
    localStorage.removeItem('broker_access_token'); // clear the active token reference
    setTokenHistory([]);
  };

  // Delete a SINGLE token
  const handleDeleteOne = (id) => {
    const updatedHistory = tokenHistory.filter(token => token.id !== id);
    setTokenHistory(updatedHistory);
    localStorage.setItem('broker_token_history', JSON.stringify(updatedHistory));

    // If history is empty, clear the active token reference too
    if (updatedHistory.length === 0) {
      localStorage.removeItem('broker_access_token');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Get the JWT token stored after login
      const jwtToken = localStorage.getItem('user_jwt_token'); // store this on login

      if (!jwtToken) {
        setError('You must be logged in to generate token');
        setIsLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/kite/generate-kite-access-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Pass JWT token for authentication
          'Authorization': `Bearer ${jwtToken}`
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to generate token');
      }

      // Access token from backend response
      const tokenValue = data.access_token;

      // Current time for history
      const now = new Date();
      const timeString = now.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });

      // Create token history object
      const newTokenObj = {
        id: Date.now(),
        token: tokenValue,
        time: timeString
      };

      // Update state & local storage
      const updatedHistory = [newTokenObj, ...tokenHistory];
      setTokenHistory(updatedHistory);
      localStorage.setItem('broker_token_history', JSON.stringify(updatedHistory));
      localStorage.setItem('broker_access_token', tokenValue); // Active token

    } catch (err) {
      setError(err.message || 'Network error. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };


  const inputClass = "w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 block p-2.5 outline-none transition-all";
  const labelClass = "block text-xs font-semibold text-slate-600 mb-1";

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-3 py-2 cursor-pointer bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20 text-sm font-medium"
      >
        <Key className="w-4 h-4" />
        <span className="hidden sm:inline">Token</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">

          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto flex flex-col">

            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Generate Access Token</h2>
                <p className="text-xs text-slate-500">Enter your broker credentials securely</p>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">

              {/* --- Token History List --- */}
              {tokenHistory.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                      <History className="w-4 h-4" />
                      Generated Tokens ({tokenHistory.length})
                    </h3>
                    <button
                      onClick={handleClearAll}
                      className="text-xs text-red-600 hover:text-red-700 font-medium hover:underline"
                    >
                      Clear All History
                    </button>
                  </div>

                  {/* Scrollable List container */}
                  <div className="max-h-48 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
                    {tokenHistory.map((item, index) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border ${index === 0 ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-100'}`}
                      >
                        <div className="flex items-start gap-3">
                          {/* Status Icon */}
                          <div className={`mt-0.5 ${index === 0 ? 'text-green-600' : 'text-slate-400'}`}>
                            {index === 0 ? <CheckCircle className="w-5 h-5" /> : <History className="w-5 h-5" />}
                          </div>

                          <div className="flex-1 overflow-hidden">
                            <div className="flex items-center justify-between mb-1">
                              <span className={`text-xs font-bold ${index === 0 ? 'text-green-800' : 'text-slate-700'}`}>
                                {index === 0 ? 'New Token' : 'Old Token'}
                              </span>
                              <div className="flex items-center gap-1 text-[10px] font-mono text-slate-500 bg-white/50 px-1.5 py-0.5 rounded border border-slate-200">
                                <Clock className="w-3 h-3" />
                                {item.time}
                              </div>
                            </div>

                            <p className="text-xs text-slate-600 break-all font-mono bg-white p-2 rounded border border-slate-200/60 mb-2">
                              {item.token.substring(0, 30)}
                            </p>

                            <div className="flex gap-2">
                              <button
                                onClick={() => handleCopy(item.token, item.id)}
                                className="flex-1 flex items-center justify-center gap-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                              >
                                {copiedId === item.id ? <CheckCircle className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                                {copiedId === item.id ? 'Copied' : 'Copy'}
                              </button>

                              <button
                                onClick={() => handleDeleteOne(item.id)}
                                className="p-1.5 bg-white border border-red-100 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                                title="Remove this token"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="border-t border-slate-100 pt-4">
                <h3 className="text-sm font-bold text-slate-800 mb-3">Generate New Token</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>User ID</label>
                      <input name="userid" type="text" value={formData.userid} onChange={handleChange} className={inputClass} required />
                    </div>
                    <div>
                      <label className={labelClass}>Password</label>
                      <input name="password" type="password" value={formData.password} onChange={handleChange} className={inputClass} required />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>API Key</label>
                    <input name="api_key" type="text" value={formData.api_key} onChange={handleChange} className={inputClass} required />
                  </div>

                  <div>
                    <label className={labelClass}>API Secret</label>
                    <input name="api_secret" type="password" value={formData.api_secret} onChange={handleChange} className={inputClass} required />
                  </div>

                  <div>
                    <label className={labelClass}>TOTP Secret</label>
                    <input name="totp_secret" type="text" value={formData.totp_secret} onChange={handleChange} className={inputClass} placeholder="e.g. JBSWY3DPEHPK3PXP" required />
                  </div>

                  <div className="pt-2">
                    <Button type="submit" disabled={isLoading} className="w-full">
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Generating...
                        </>
                      ) : (
                        'Generate Token'
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default TokenModal;