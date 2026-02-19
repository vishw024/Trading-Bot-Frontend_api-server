import React, { useState, useEffect, useMemo } from 'react'; // 1. Added useMemo
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, TrendingUp } from 'lucide-react'; // Added TrendingUp for the UI badge

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const StockPickerPage = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Strategy retrieval
    const [strategyTitle, setStrategyTitle] = useState(() => {
        return location.state?.strategyTitle || sessionStorage.getItem('activeStrategy') || null;
    });

    useEffect(() => {
        if (location.state?.strategyTitle) {
            sessionStorage.setItem('activeStrategy', location.state.strategyTitle);
            setStrategyTitle(location.state.strategyTitle);
        }
    }, [location.state]);

    useEffect(() => {
        if (!strategyTitle) {
            navigate('/');
        }
    }, [strategyTitle, navigate]);

    const [selectedCategories, setSelectedCategories] = useState(['active']);
    const [stockList, setStockList] = useState([]);
    const [selectedStocks, setSelectedStocks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [customSearch, setCustomSearch] = useState('');
    const [error, setError] = useState(null);

    const categories = [
        { id: 'active', label: 'NSE Most Active' },
        { id: 'gainers', label: 'Highest Gainers' },
        { id: 'volume', label: 'Top Traded Volume' },
        { id: 'custom', label: 'Custom Selection' },
    ];

    const REAL_CATEGORIES = ['active', 'gainers', 'volume'];

    // Move this up so we can use it in sorting
    const selectedRealCategories = selectedCategories.filter(cat => 
        REAL_CATEGORIES.includes(cat)
    );
    const shouldShowCategoryLabels = selectedRealCategories.length > 1;

    useEffect(() => {
        fetchAggregatedStocks();
    }, [selectedCategories]);

    const fetchAggregatedStocks = async () => {
        if (selectedCategories.length === 0) {
            setStockList([]);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            let apiCategories = selectedCategories.filter(c => c !== 'custom');
            if (apiCategories.length === 0 && selectedCategories.includes('custom')) {
                apiCategories = ['all'];
            }

            const query = apiCategories.map(c => `categories=${c}`).join('&');
            const response = await fetch(`${API_URL}/stocks/aggregated?${query}`);

            if (!response.ok) throw new Error("Failed to fetch");

            const data = await response.json();
            setStockList(data);
        } catch (err) {
            console.error(err);
            setError("Could not load market data");
        } finally {
            setLoading(false);
        }
    };

    const toggleCategory = (catId) => {
        if (selectedCategories.includes(catId)) {
            setSelectedCategories(selectedCategories.filter(id => id !== catId));
        } else {
            setSelectedCategories([...selectedCategories, catId]);
        }
    };

    const toggleStockSelection = (symbol) => {
        if (selectedStocks.includes(symbol)) {
            setSelectedStocks(prev => prev.filter(s => s !== symbol));
        } else {
            setSelectedStocks(prev => [...prev, symbol]);
        }
    };

    const handleSubmit = () => {
        if (selectedStocks.length === 0) {
            alert("Please select at least one stock");
            return;
        }
        console.log("Navigating with:", selectedStocks, strategyTitle);
        navigate('/start-investment', {
            state: {
                tickers: selectedStocks,
                strategyTitle
            }
        });
    };

    // --- NEW: SMART SORTING LOGIC ---
    const sortedDisplayList = useMemo(() => {
        // 1. First, apply Custom Search filter
        let list = selectedCategories.includes('custom') && customSearch
            ? stockList.filter(stock => 
                stock.symbol.toLowerCase().includes(customSearch.toLowerCase())
            )
            : stockList;

        // 2. If only 1 category is selected, no need to sort by overlap
        if (selectedRealCategories.length <= 1) return list;

        // 3. Sort by "Overlap Score" (Descending)
        // If a stock is in 3 categories, it appears before a stock in 2 categories.
        return [...list].sort((a, b) => {
            // Count matches for Stock A
            const matchesA = selectedRealCategories.reduce((count, cat) => 
                a.categories?.includes(cat) ? count + 1 : count, 0);
            
            // Count matches for Stock B
            const matchesB = selectedRealCategories.reduce((count, cat) => 
                b.categories?.includes(cat) ? count + 1 : count, 0);

            return matchesB - matchesA; // Higher score first
        });

    }, [stockList, selectedCategories, customSearch, selectedRealCategories]);
    // -------------------------------

    const isAllSelected =
        sortedDisplayList.length > 0 &&
        sortedDisplayList.every(stock => selectedStocks.includes(stock.symbol));

    const toggleSelectAll = () => {
        if (isAllSelected) {
            setSelectedStocks(prev =>
                prev.filter(s => !sortedDisplayList.some(stock => stock.symbol === s))
            );
        } else {
            setSelectedStocks(prev =>
                Array.from(new Set([
                    ...prev,
                    ...sortedDisplayList.map(stock => stock.symbol)
                ]))
            );
        }
    };

    return (
        <div className="bg-[#F3F6F8] min-h-screen p-4 sm:p-6 md:p-8 font-sans">
            <div className="max-w-7xl mx-auto">

                <div className="flex justify-between items-center mb-8">
                    <div>
                        <button 
                            onClick={() => navigate('/buckets')}
                            className="flex items-center text-slate-500 hover:text-slate-700 mb-2 transition-colors text-sm font-medium"
                        >
                            <ArrowLeft className="w-4 h-4 mr-1" />
                            Back to Strategies
                        </button>
                        <h1 className="text-2xl font-bold mb-2 text-slate-900">Stock Picker</h1>
                        <p className="text-slate-500">
                            Strategy: <span className="font-bold text-green-600">{strategyTitle || "Loading..."}</span>
                        </p>
                    </div>
                </div>

                {/* CATEGORY CHECKBOXES */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6">
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Select Data Sources</h3>
                    <div className="flex flex-wrap gap-4">
                        {categories.map((cat) => (
                            <label
                                key={cat.id}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all select-none ${selectedCategories.includes(cat.id)
                                    ? 'bg-green-50 border-green-500 text-green-700'
                                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                                    }`}
                            >
                                <div className={`w-5 h-5 rounded border flex items-center justify-center ${selectedCategories.includes(cat.id) ? 'bg-green-500 border-green-500' : 'bg-white border-slate-300'
                                    }`}>
                                    {selectedCategories.includes(cat.id) && (
                                        <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                                        </svg>
                                    )}
                                </div>
                                <input
                                    type="checkbox"
                                    className="hidden"
                                    checked={selectedCategories.includes(cat.id)}
                                    onChange={() => toggleCategory(cat.id)}
                                />
                                <span className="font-medium">{cat.label}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* SEARCH BAR */}
                {selectedCategories.includes('custom') && (
                    <div className="mb-6">
                        <input
                            type="text"
                            placeholder="Search specific symbol..."
                            className="w-full p-4 bg-white border border-slate-200 rounded-xl text-slate-900 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none shadow-sm"
                            value={customSearch}
                            onChange={(e) => setCustomSearch(e.target.value)}
                        />
                    </div>
                )}

                {error && (
                    <div className="p-4 bg-red-50 text-red-600 border border-red-100 rounded-xl mb-4 text-sm font-medium">
                        {error}
                    </div>
                )}

                {/* RESULTS GRID */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 min-h-[400px]">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-slate-800">
                            Available Stocks ({sortedDisplayList.length})
                        </h3>

                        <label className="flex items-center gap-2 text-sm font-medium text-slate-600 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={isAllSelected}
                                onChange={toggleSelectAll}
                                className="accent-green-600"
                            />
                            Select All
                        </label>
                    </div>

                    <div className="h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                        {stockList.length === 0 && !loading ? (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                                <p>Select a category above to load stocks.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                                {sortedDisplayList.map(stock => {
                                    // Calculate match count for UI highlighting
                                    const matchCount = selectedRealCategories.reduce((count, cat) => 
                                        stock.categories?.includes(cat) ? count + 1 : count, 0);
                                    
                                    // Highlight if it's a "Top Pick" (matches all selected criteria)
                                    const isTopPick = selectedRealCategories.length > 1 && matchCount === selectedRealCategories.length;

                                    return (
                                        <div
                                            key={stock.symbol}
                                            onClick={() => toggleStockSelection(stock.symbol)}
                                            className={`relative cursor-pointer px-3 py-2.5 rounded-lg border transition-all select-none text-sm font-semibold
                                                ${selectedStocks.includes(stock.symbol)
                                                    ? 'bg-green-50 border-green-500 text-green-700'
                                                    : isTopPick 
                                                        ? 'bg-amber-50 border-amber-300 text-slate-800 hover:bg-amber-100' // Highlight top picks
                                                        : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
                                                }`}
                                        >
                                            {/* Optional: Add a small star/icon for top picks */}
                                            {isTopPick && (
                                                <div className="absolute -top-1 -right-1 bg-amber-400 text-white rounded-full p-0.5 shadow-sm z-10">
                                                    <TrendingUp className="w-3 h-3" />
                                                </div>
                                            )}

                                            <div className="flex justify-between items-center">
                                                <span>{stock.symbol}</span>
                                                {selectedStocks.includes(stock.symbol) && (
                                                    <span className="text-green-600">✔</span>
                                                )}
                                            </div>

                                            {shouldShowCategoryLabels && (
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    {stock.categories
                                                        .filter(cat => REAL_CATEGORIES.includes(cat))
                                                        .map(cat => (
                                                            <span
                                                                key={cat}
                                                                className={`text-[10px] px-1.5 py-0.5 rounded-full 
                                                                    ${selectedCategories.includes(cat) 
                                                                        ? 'bg-slate-700 text-white' 
                                                                        : 'bg-slate-200 text-slate-500 opacity-50'}`}
                                                            >
                                                                {cat}
                                                            </span>
                                                        ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* FOOTER */}
                <div className="mt-6 flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div>
                        <span className="text-slate-500 text-sm">Selected for Portfolio: </span>
                        <span className="text-2xl font-bold text-slate-900 ml-2">{selectedStocks.length}</span>
                    </div>
                    <button
                        onClick={handleSubmit}
                        className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-green-200 transition-transform active:scale-95 flex items-center gap-2"
                    >
                        <span>Confirm Selection</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StockPickerPage;