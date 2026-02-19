import React, { useState } from 'react';
import {
    Bot,
    TrendingUp,
    TrendingDown,
    Activity,
    BarChart3,
    Clock,
    Zap,
    RefreshCw,
    CheckCircle,
    History
} from 'lucide-react';
import StockDetailModal from './StockDetailModal';

// --- MOCK DATA ---
const STOCK_PICKS = [
    {
        id: 1,
        ticker: 'RELIANCE',
        name: 'Reliance Industries',
        signal: 'Buy',
        return: '+12.5%',
        confidence: 85,
        strategy: 'MACD Bullish Crossover',
        timestamp: '10 min ago'
    },
    {
        id: 2,
        ticker: 'TCS',
        name: 'Tata Consultancy Services',
        signal: 'Buy',
        return: '+8.3%',
        confidence: 78,
        strategy: 'RSI Oversold + MA Cross',
        timestamp: '25 min ago'
    },
    {
        id: 3,
        ticker: 'HDFC',
        name: 'HDFC Bank',
        signal: 'Sell',
        return: '-3.2%',
        confidence: 72,
        strategy: 'Resistance Breakout Failure',
        timestamp: '40 min ago'
    }
];

const RECENT_SIGNALS = [
    {
        id: 1,
        ticker: 'INFY',
        name: 'Infosys Limited',
        status: 'Executed',
        return: '+15.7%',
        date: '6/3/2024',
        strategy: 'Bollinger Band Squeeze',
        isWin: true
    },
    {
        id: 2,
        ticker: 'TATAMOTORS',
        name: 'Tata Motors',
        status: 'Executed',
        return: '-2.1%',
        date: '5/3/2024',
        strategy: 'RSI Divergence',
        isWin: false
    },
    {
        id: 3,
        ticker: 'SBIN',
        name: 'State Bank of India',
        status: 'Executed',
        return: '+5.4%',
        date: '4/3/2024',
        strategy: 'MACD Crossover',
        isWin: true
    }
];

const STRATEGIES = [
    { name: 'MACD Crossover', rate: 85, signals: 45 },
    { name: 'RSI + MA Combo', rate: 78, signals: 38 },
    { name: 'Bollinger Bands', rate: 72, signals: 29 },
    { name: 'Support/Resistance', rate: 68, signals: 31 },
];

const PERFORMANCE_STATS = {
    successRate: 78,
    avgReturn: '+12.3%',
    totalSignals: 156
};

// --- SUB-COMPONENTS

// 1. Today's Pick Card
const StockCard = ({ stock, onClick }) => {
    const isBuy = stock.signal === 'Buy';

    return (
        <div
            onClick={() => onClick(stock)}
            className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 shadow-sm hover:bg-gray-50 transition-all cursor-pointer mb-4 hover:border-slate-300"
        >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 border-b border-slate-50 pb-4">

                {/* Left: Ticker & Name */}
                <div className="flex items-start gap-3 w-full sm:w-auto">
                    <div className={`mt-1 p-2 rounded-lg shrink-0 ${isBuy ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                        {isBuy ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                    </div>
                    <div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-slate-900">{stock.ticker}</h3>
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded ${isBuy ? 'bg-slate-900 text-white' : 'bg-red-500 text-white'}`}>
                                {stock.signal}
                            </span>
                        </div>
                        <p className="text-sm text-slate-500">{stock.name}</p>
                    </div>
                </div>

                {/* Stats Row */}
                <div className="flex w-full sm:w-auto justify-between sm:justify-end gap-6 sm:gap-8">
                    <div className="text-left sm:text-right">
                        <p className={`text-lg ${isBuy ? 'text-green-600' : 'text-red-600'}`}>
                            {stock.return}
                        </p>
                        <p className="text-xs mt-1 text-slate-400 uppercase tracking-wide">Expected Return</p>
                    </div>
                    <div className="text-right sm:text-right">
                        <div className={`inline-flex items-center justify-center px-2 py-1 rounded-md text-sm ${stock.confidence >= 80 ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                            }`}>
                            {stock.confidence}%
                        </div>
                        <p className="text-xs text-slate-400 uppercase tracking-wide mt-1">Confidence</p>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2 text-slate-500 text-sm">
                <BarChart3 className="w-4 h-4 shrink-0" />
                <span className="truncate">{stock.strategy}</span>
            </div>
        </div>
    );
};

// 2. Recent Signal Card (Executed History)
const RecentSignalCard = ({ signal }) => {
    return (
        <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 shadow-sm hover:bg-gray-50 transition-shadow mb-4">
            {/* Top Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-2">
                <div className="flex gap-3 w-full sm:w-auto">
                    {/* Icon */}
                    <div className={`mt-1 p-2 rounded-lg shrink-0 ${signal.isWin ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                        {signal.isWin ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                    </div>

                    {/* Ticker & Status */}
                    <div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-slate-900">{signal.ticker}</h3>
                            <span className="bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded border border-slate-200">
                                {signal.status}
                            </span>
                        </div>
                        <p className="text-sm text-slate-500">{signal.name}</p>
                    </div>
                </div>

                {/* Return & Realized Label, left aligned on mobile */}
                <div className="text-left sm:text-right w-full sm:w-auto pl-[52px] sm:pl-0">
                    <div className={`flex items-center sm:justify-end gap-1 text-lg ${signal.isWin ? 'text-green-600' : 'text-red-600'}`}>
                        {signal.isWin && <CheckCircle className="w-5 h-5" />}
                        {signal.return}
                    </div>
                    <p className="text-xs text-slate-400 font-medium">Realized</p>
                </div>
            </div>

            {/* Divider */}
            <div className="border-t border-slate-100 my-3"></div>

            {/* Bottom Section */}
            <div className="flex justify-between items-center text-sm text-slate-500">
                <span className="truncate mr-4">{signal.strategy}</span>
                <span className="whitespace-nowrap">{signal.date}</span>
            </div>
        </div>
    );
};

const StrategyRow = ({ strategy }) => (
    <div className="mb-5 last:mb-0">
        <div className="flex justify-between items-end mb-1">
            <span className="text-sm font-semibold text-slate-700">{strategy.name}</span>
            <span className="text-sm font-bold text-slate-900">{strategy.rate}%</span>
        </div>
        {/* Progress Bar Container */}
        <div className="w-full bg-slate-100 rounded-full h-2 mb-1">
            <div
                className="bg-slate-900 h-2 rounded-full transition-all duration-500"
                style={{ width: `${strategy.rate}%` }}
            ></div>
        </div>
        <span className="text-xs text-slate-400">{strategy.signals} signals this month</span>
    </div>
);

// --- MAIN PAGE COMPONENT
const AIPicksPage = () => {
    const [activeTab, setActiveTab] = useState('today');
    const [selectedStock, setSelectedStock] = useState(null);

    return (
        <div className="bg-[#F3F6F8] min-h-screen p-4 sm:p-6 md:p-8 font-sans">
            
            {/* --- RENDER MODAL IF STOCK SELECTED --- */}
            {selectedStock && (
                <StockDetailModal
                    stock={selectedStock}
                    onClose={() => setSelectedStock(null)}
                />
            )}

            <div className="max-w-7xl mx-auto">

                {/* Page Header */}
                <div className="flex flex-row items-start sm:items-center gap-4 sm:mb-8 mb-4">
                    <div className="sm:w-12 sm:h-12 w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                        <Bot className="sm:w-7 sm:h-7 w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="sm:text-2xl text-lg font-semibold text-slate-900">AI Stock Recommendations</h1>
                        <p className="text-slate-500 text-sm">Smart trade ideas powered by advanced algorithms</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* LEFT COLUMN */}
                    <div className="lg:col-span-2 sm:space-y-6 space-y-4">
                        <div className="flex p-1 bg-slate-200/60 rounded-full w-full">
                            <button
                                onClick={() => setActiveTab('today')}
                                className={`flex-1 py-1 rounded-full text-sm font-semibold transition-all duration-200 ${activeTab === 'today'
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700'
                                    }`}
                            >
                                Today's Picks
                            </button>
                            <button
                                onClick={() => setActiveTab('recent')}
                                className={`flex-1 py-1 rounded-full text-sm font-semibold transition-all duration-200 ${activeTab === 'recent'
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700'
                                    }`}
                            >
                                Recent Signals
                            </button>
                        </div>

                        {/* Content Section */}
                        <div>
                            {/* Header for Active Tab */}
                            <div className="mb-4">
                                {activeTab === 'today' ? (
                                    <>
                                        <div className="flex items-center gap-2 mb-2">
                                            <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
                                            <h2 className="text-lg font-bold text-slate-800">Today's Smart Stock Picks</h2>
                                        </div>
                                        <p className="text-sm text-slate-500">
                                            Best trade ideas from popular algorithms - Updated every 15 minutes
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <div className="flex items-center gap-2 mb-2">
                                            <History className="w-5 h-5 text-slate-700" />
                                            <h2 className="text-lg font-bold text-slate-800">Recent Signals Performance</h2>
                                        </div>
                                        <p className="text-sm text-slate-500">
                                            Track how our recent recommendations performed
                                        </p>
                                    </>
                                )}
                            </div>

                            {/* Cards List */}
                            <div>
                                {activeTab === 'today'
                                    ? STOCK_PICKS.map((stock) => (
                                        <StockCard
                                            key={stock.id}
                                            stock={stock}
                                            onClick={setSelectedStock}
                                        />
                                    ))
                                    : RECENT_SIGNALS.map((signal) => (
                                        <RecentSignalCard key={signal.id} signal={signal} />
                                    ))
                                }
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN */}
                    <div className="space-y-6">

                        {/* Card 1: AI Performance */}
                        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-2 mb-6">
                                <Activity className="w-5 h-5 text-slate-700" />
                                <h3 className="font-bold text-slate-900">AI Performance</h3>
                            </div>

                            <div className="bg-green-50 rounded-lg p-6 text-center mb-6">
                                <span className="block text-4xl font-bold text-green-600 mb-1">{PERFORMANCE_STATS.successRate}%</span>
                                <span className="text-sm text-green-800">Success Rate (30 days)</span>
                            </div>

                            <div className="flex justify-between text-center px-4">
                                <div>
                                    <span className="block text-lg font-bold text-slate-900">{PERFORMANCE_STATS.avgReturn}</span>
                                    <span className="text-xs text-slate-500">Avg Return</span>
                                </div>
                                <div className="w-px bg-slate-200 h-10"></div>
                                <div>
                                    <span className="block text-lg font-bold text-slate-900">{PERFORMANCE_STATS.totalSignals}</span>
                                    <span className="text-xs text-slate-500">Total Signals</span>
                                </div>
                            </div>
                        </div>

                        {/* Card 2: Top Strategies */}
                        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                            <h3 className="font-bold text-slate-900 mb-6">Top Strategies</h3>
                            <div className="space-y-2">
                                {STRATEGIES.map((strat) => (
                                    <StrategyRow key={strat.name} strategy={strat} />
                                ))}
                            </div>
                        </div>

                        {/* Card 3: Market Insights */}
                        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-2 mb-4">
                                <RefreshCw className="w-5 h-5 text-slate-700" />
                                <h3 className="font-bold text-slate-900">Market Insights</h3>
                            </div>

                            <div className="bg-blue-50 rounded-lg p-4 mb-3 border border-blue-100">
                                <div className="flex items-center gap-2 mb-1">
                                    <TrendingUp className="w-4 h-4 text-blue-600" />
                                    <span className="text-xs font-bold text-blue-700 uppercase">Market Sentiment</span>
                                </div>
                                <p className="text-lg font-bold text-blue-900">Bullish</p>
                                <p className="text-xs text-blue-700 mt-1">Strong buying momentum in IT and pharma sectors</p>
                            </div>

                            <div className="bg-amber-50 rounded-lg p-4 border border-amber-100">
                                <div className="flex items-center gap-2 mb-1">
                                    <Clock className="w-4 h-4 text-amber-600" />
                                    <span className="text-xs font-bold text-amber-700 uppercase">Next Update</span>
                                </div>
                                <p className="text-lg font-bold text-amber-900">15 minutes</p>
                                <p className="text-xs text-amber-700 mt-1">Algorithm refresh in progress</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIPicksPage;