import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Target,
  PieChart as PieChartIcon,
  Eye,
  Bot,
  LayoutDashboard
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from "recharts";
import { getISTDate, getISTDateString, getISTTime } from '../../utils/date';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/* --- MOCK COMPONENT FOR MISSING IMPORT --- */
/* Replacing "../../components/features/ExportXlxs" to allow compilation */
const ExportXlxs = ({ label }) => (
  <button className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors shadow-sm">
    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
    {label}
  </button>
);

/* MOCK GRAPH DATA (Keep existing) */
const GRAPH_DATA = {
  '1M': [
    { label: '01 Jun', value: 112000 },
    { label: '05 Jun', value: 113500 },
    { label: '10 Jun', value: 114200 },
    { label: '15 Jun', value: 112800 },
    { label: '20 Jun', value: 114500 },
    { label: '25 Jun', value: 115000 },
  ],
  '3M': [
    { label: 'Apr', value: 108000 },
    { label: 'May', value: 112000 },
    { label: 'Jun', value: 115000 },
  ],
  '6M': [
    { label: '2024-01', value: 98000 },
    { label: '2024-02', value: 102000 },
    { label: '2024-03', value: 99500 },
    { label: '2024-04', value: 108000 },
    { label: '2024-05', value: 112000 },
    { label: '2024-06', value: 115000 },
  ],
  '1Y': [
    { label: 'Jul', value: 85000 },
    { label: 'Aug', value: 88000 },
    { label: 'Sep', value: 92000 },
    { label: 'Oct', value: 90000 },
    { label: 'Nov', value: 95000 },
    { label: 'Dec', value: 98000 },
    { label: 'Jan', value: 98000 },
    { label: 'Feb', value: 102000 },
    { label: 'Mar', value: 99500 },
    { label: 'Apr', value: 108000 },
    { label: 'May', value: 112000 },
    { label: 'Jun', value: 115000 },
  ],
};

/* PortfolioChart Component (Keep existing) */
const PortfolioChart = ({ data }) => {
  const [hoveredData, setHoveredData] = useState(null);
  const graphRef = useRef(null);
  const [animateChart, setAnimateChart] = useState(false);

  useEffect(() => {
    setAnimateChart(false);
    const timer = setTimeout(() => setAnimateChart(true), 100);
    return () => clearTimeout(timer);
  }, [data]);

  const width = 600;
  const height = 300;
  const paddingX = 50;
  const paddingY = 40;

  const maxVal = Math.max(...data.map(d => d.value)) * 1.1;

  const getX = (index) => paddingX + (index / (data.length - 1)) * (width - 2 * paddingX);
  const getY = (value) => height - paddingY - (value / maxVal) * (height - 2 * paddingY);

  const pathD = useMemo(() => {
    return data.reduce((acc, d, i, arr) => {
      if (i === 0) return `M ${getX(i)} ${getY(d.value)}`;
      const prev = arr[i - 1];
      const currX = getX(i);
      const currY = getY(d.value);
      const prevX = getX(i - 1);
      const prevY = getY(prev.value);

      const controlX1 = prevX + (currX - prevX) * 0.4;
      const controlX2 = currX - (currX - prevX) * 0.4;

      return `${acc} C ${controlX1} ${prevY}, ${controlX2} ${currY}, ${currX} ${currY}`;
    }, '');
  }, [data, maxVal]);

  const pathLength = 2000;

  const clientXtoSvgX = (clientX) => {
    const svg = graphRef.current?.querySelector("svg");
    if (!svg) return 0;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    return pt.matrixTransform(svg.getScreenCTM().inverse()).x;
  };

  const handleMouseMove = (e) => {
    if (!graphRef.current) return;
    const svgX = clientXtoSvgX(e.clientX);

    let closest = data[0];
    let minDiff = Math.abs(svgX - getX(0));

    data.forEach((d, i) => {
      const pointX = getX(i);
      const diff = Math.abs(svgX - pointX);
      if (diff < minDiff) {
        minDiff = diff;
        closest = d;
      }
    });

    setHoveredData({ ...closest, x: getX(data.indexOf(closest)), y: getY(closest.value) });
  };

  return (
    <div
      className="relative w-full h-[320px] cursor-crosshair select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredData(null)}
      ref={graphRef}
    >
      {hoveredData && (
        <div
          className="absolute z-10 bg-white shadow-xl border border-slate-100 p-4 rounded-lg pointer-events-none transform -translate-x-1/2 -translate-y-[120%]"
          style={{ left: `${(hoveredData.x / width) * 100}%`, top: `${(hoveredData.y / height) * 100}%` }}
        >
          <p className="text-sm text-slate-800 mb-1">Month: {hoveredData.label}</p>
          <p className="text-base font-medium text-emerald-500">Portfolio Value : ₹{hoveredData.value.toLocaleString('en-IN')}</p>
          <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-b border-r border-slate-100 transform rotate-45"></div>
        </div>
      )}

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
        {[0, 30000, 60000, 90000, 120000].map((val, i) => {
          if (val > maxVal) return null;
          const y = getY(val);
          return (
            <g key={i}>
              <line x1={paddingX} y1={y} x2={width - paddingX} y2={y} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 4" />
              <text x={paddingX - 10} y={y + 4} textAnchor="end" className="text-[10px] fill-slate-400 font-mono">₹{val >= 1000 ? `${val / 1000}K` : val}</text>
            </g>
          );
        })}

        {data.map((d, i) => {
          if (data.length > 8 && i % 2 !== 0) return null;
          return (
            <text
              key={i}
              x={getX(i)}
              y={height - 10}
              textAnchor="middle"
              className="text-[10px] fill-slate-400 font-mono"
            >
              {d.label}
            </text>
          );
        })}

        <path
          d={pathD}
          fill="none"
          stroke="#10b981"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-1000 ease-out"
          style={{
            strokeDasharray: pathLength,
            strokeDashoffset: animateChart ? 0 : pathLength
          }}
        />

        {data.map((d, i) => (
          <circle
            key={i}
            cx={getX(i)}
            cy={getY(d.value)}
            r="4"
            fill="#10b981"
            className="transition-opacity duration-500"
            style={{ opacity: animateChart ? 1 : 0 }}
          />
        ))}

        {hoveredData && (
          <>
            <line
              x1={hoveredData.x}
              y1={paddingY}
              x2={hoveredData.x}
              y2={height - paddingY}
              stroke="#cbd5e1"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <circle
              cx={hoveredData.x}
              cy={hoveredData.y}
              r="6"
              fill="white"
              stroke="#10b981"
              strokeWidth="3"
            />
          </>
        )}
      </svg>
    </div>
  );
};

/* DonutChart Component (Keep existing) */
const DonutChart = () => {
  const segments = [
    { value: 34.3, color: '#10b981' },
    { value: 33.7, color: '#3b82f6' },
    { value: 32.1, color: '#facc15' }
  ];

  const size = 160;
  const strokeWidth = 12;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 flex items-center justify-center py-6">
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="transform -rotate-90">
            <circle cx={center} cy={center} r={radius} fill="transparent" stroke="#f1f5f9" strokeWidth={strokeWidth} />
            {segments.map((seg, i) => {
              const dashArray = (seg.value / 100) * circumference;
              const dashOffset = -((accumulatedPercent / 100) * circumference);
              accumulatedPercent += seg.value;
              return (
                <circle
                  key={i}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dashArray} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
        </div>
      </div>

      <div className="space-y-4 mt-2">
        {segments.map((seg, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }}></div>
              <span className="text-slate-600 font-medium">Balanced Portfolio</span>
            </div>
            <span className="font-bold text-slate-900">{seg.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* --- NEW: INTRADAY OVERVIEW COMPONENT --- */
const IntradayOverview = ({ user }) => {
  const [snapshots, setSnapshots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mock Signals (since DB doesn't have them yet)
  const mockSignals = [
    { sym: "NIFTY", score: 0.85, type: "LONG" },
    { sym: "BANKNIFTY", score: 0.72, type: "LONG" },
    { sym: "RELIANCE", score: -0.65, type: "SHORT" },
    { sym: "HDFCBANK", score: 0.45, type: "LONG" },
  ];

  useEffect(() => {
    const fetchIntraday = async () => {
      try {
        setLoading(true);
        // const today = new Date().toISOString().split('T')[0];
        const today = getISTDateString();
        const clientId = user?.client_id || 786;

        const response = await fetch(`${API_URL}/overview?client_id=${clientId}&date=${today}`);

        if (!response.ok) throw new Error("API Connection Failed");
        const data = await response.json();
        setSnapshots(data.snapshots || []);
      } catch (err) {
        console.error(err);
        setError("Could not load intraday data");
      } finally {
        setLoading(false);
      }
    };
    fetchIntraday();
  }, [user]);

  const latestState = useMemo(() => snapshots[snapshots.length - 1] || null, [snapshots]);

  // const chartData = useMemo(() => {
  //   return snapshots.map(row => ({
  //     time: row.snapshot_time.split('T')[1].substring(0, 5),
  //     pnl: row.total_pnl,
  //     equity: row.current_equity
  //   }));
  // }, [snapshots]);

  const chartData = useMemo(() => {
    return snapshots.map(row => ({
      time: getISTTime(row.snapshot_time),
      pnl: row.total_pnl,
      equity: row.current_equity
    }));
  }, [snapshots]);


  if (loading) return <div className="p-12 text-center text-slate-500">Loading Intraday Data...</div>;
  if (!latestState) return <div className="p-12 text-center text-slate-500">No trading data found for today.</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* Intraday KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total P&L", value: `₹${latestState.total_pnl.toFixed(2)}`, color: latestState.total_pnl >= 0 ? "text-green-600" : "text-red-600" },
          { label: "Win Rate", value: `${latestState.win_rate.toFixed(1)}%`, sub: `${latestState.total_trades} Trades`, color: "text-blue-600" },
          { label: "Current Equity", value: `₹${latestState.current_equity.toFixed(0)}`, color: "text-slate-900" },
          { label: "Rejected Orders", value: latestState.rejected_orders, color: latestState.rejected_orders > 0 ? "text-orange-500" : "text-green-600" },
        ].map((item, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-sm font-medium text-slate-500 mb-1">{item.label}</p>
            <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
            {item.sub && <p className="text-xs text-slate-400 mt-1">{item.sub}</p>}
          </div>
        ))}
      </div>

      {/* Intraday Chart & Signals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4">Intraday Equity Curve</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="pnlGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#0f172a', fontSize: '13px' }}
                />
                <ReferenceLine y={0} stroke="#cbd5e1" strokeDasharray="3 3" />
                <Area type="monotone" dataKey="pnl" stroke="#3b82f6" strokeWidth={2} fill="url(#pnlGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Signals */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4">Live Signals</h3>
          <div className="space-y-4">
            {mockSignals.map((s, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className={`w-1.5 h-8 rounded-full ${s.type === 'LONG' ? 'bg-green-500' : 'bg-red-500'}`} />
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{s.sym}</p>
                    <p className={`text-xs font-bold ${s.type === 'LONG' ? 'text-green-600' : 'text-red-600'}`}>
                      {s.type}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Score</p>
                  <p className="font-mono font-bold text-slate-800">{s.score}</p>
                </div>
              </div>
            ))}
            <p className="text-xs text-center text-slate-400 mt-4 italic">Signal data simulated for preview</p>
          </div>
        </div>
      </div>
    </div>
  );
};


/* --- MAIN DASHBOARD PAGE --- */
const DashboardPage = ({ user }) => {

  const [activeTab, setActiveTab] = useState('portfolio'); // 'portfolio' | 'intraday'

  /* ACTIVE BUCKETS */
  const [activeBuckets, setActiveBuckets] = useState([]);

  const [portfolioStats, setPortfolioStats] = useState({
    totalInvestment: '0',
    currentValue: '0',
    totalPnL: '0',
    roi: '0.00%',
    isProfit: true
  });

  const [chartPeriod, setChartPeriod] = useState('6M');
  const chartData = GRAPH_DATA[chartPeriod];

  /* FIXED API URL FOR PREVIEW */
  // const API_URL = "http://localhost:8000";
  const USER_ID = user?.client_id || "786";

  /* Fetch positions API */
  useEffect(() => {
    const fetchPositions = async () => {
      try {
        const today = new Date().toISOString().split("T")[0];
        const response = await fetch(`${API_URL}/positions?client_id=${USER_ID}&date=${today}`);
        const data = await response.json();

        const totalInvestment = data.totalInvestment || 0;
        const totalPnL = data.totalPnL || 0;

        setPortfolioStats({
          totalInvestment: totalInvestment.toLocaleString("en-IN"),
          currentValue: (0).toLocaleString("en-IN"),
          totalPnL: (totalPnL >= 0 ? "+" : "") + totalPnL.toLocaleString("en-IN"),
          roi: "+0.00%",
          isProfit: totalPnL >= 0
        });

        setActiveBuckets([
          {
            title: "Your Portfolio",
            subtitle: "Summary only",
            invested: totalInvestment,
            current: 0,
            isProfit: totalPnL >= 0,
            roi: "+0.00%",
            expiry: "Open"
          }
        ]);
      } catch (error) {
        console.error("Error fetching positions:", error);
      }
    };

    fetchPositions();
  }, [USER_ID]);

  /* Market open function */
  const isMarketOpen = () => {
    // const now = new Date();
    const now = getISTDate();
    const day = now.getDay();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const timeInMinutes = hours * 60 + minutes;
    const marketOpenMinutes = 9 * 60 + 15;    // 9:15 AM
    const marketCloseMinutes = 15 * 60 + 30;    // 3:30 PM
    const isWeekday = day >= 1 && day <= 5;
    const isWithinTime = timeInMinutes >= marketOpenMinutes && timeInMinutes <= marketCloseMinutes;
    return isWeekday && isWithinTime;
  };

  const marketOpen = isMarketOpen();

  return (
    <div className="bg-[#FFFFFF] sm:bg-[#F3F6F8] min-h-screen font-sans flex flex-col">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-8 flex-1 flex flex-col">

        <div className="py-8">

          {/* HEADER & TOGGLE */}
          <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {activeTab === 'portfolio' ? 'Portfolio Dashboard' : 'Intraday Bot Overview'}
              </h1>
              <p className="text-slate-500 mt-1">
                {activeTab === 'portfolio' ? 'Track your investments and performance' : 'Live intraday trading performance'}
              </p>
            </div>

            {/* TOGGLE TABS */}
            <div className="bg-slate-200/60 p-1 rounded-xl flex items-center font-medium text-sm">
              <button
                onClick={() => setActiveTab('portfolio')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${activeTab === 'portfolio'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                  }`}
              >
                <LayoutDashboard className="w-4 h-4" /> Portfolio
              </button>
              <button
                onClick={() => setActiveTab('intraday')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${activeTab === 'intraday'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                  }`}
              >
                <Bot className="w-4 h-4" /> Bot Overview
              </button>
            </div>
          </div>

          {/* EXPORT BUTTONS (Show only on Portfolio for now) */}
          {activeTab === 'portfolio' && (
            <div className="flex flex-wrap gap-3 mb-5.5">
              <ExportXlxs user={user} exportType="margins" label="Margin Snapshot" />
              <ExportXlxs user={user} exportType="margin_tracking" label="Margin Tracking" />
              <ExportXlxs user={user} exportType="tracking" label="Order Tracking" />
            </div>
          )}

          {/* CONDITIONAL CONTENT RENDERING */}
          {activeTab === 'portfolio' ? (
            /* --- EXISTING PORTFOLIO UI --- */
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-2 text-slate-500 text-sm font-medium"><span className="font-bold text-lg">$</span> Total Investment</div>
                  <p className="text-2xl font-bold text-slate-900">₹{portfolioStats.totalInvestment}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-2 text-slate-500 text-sm font-medium"><TrendingUp className="w-4 h-4" /> Current Value</div>
                  <p className="text-2xl font-bold text-slate-900">₹{portfolioStats.currentValue}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-2 text-slate-500 text-sm font-medium">
                    {portfolioStats.isProfit ? (
                      <TrendingUp className="w-4 h-4 text-green-600" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-500" />
                    )}
                    Total P&L
                  </div>

                  <p className={`text-2xl font-bold ${portfolioStats.isProfit ? "text-green-600" : "text-red-500"}`}>
                    {portfolioStats.totalPnL}
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-2 text-slate-500 text-sm font-medium"><Target className="w-4 h-4" /> ROI</div>
                  <p className={`text-2xl font-bold ${portfolioStats.isProfit ? 'text-green-600' : 'text-red-500'}`}>{portfolioStats.roi}</p>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-900">Portfolio Performance</h3>
                    <div className="flex gap-2">
                      {['1M', '3M', '6M', '1Y'].map(t => (
                        <button
                          key={t}
                          onClick={() => setChartPeriod(t)}
                          className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${chartPeriod === t ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <PortfolioChart data={chartData} />
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                  <div className="flex items-center gap-2 mb-2">
                    <PieChartIcon className="w-5 h-5 text-slate-700" />
                    <h3 className="font-bold text-slate-900">Portfolio Distribution</h3>
                  </div>
                  <DonutChart />
                </div>
              </div>

              {/* Buckets List */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-slate-900">Your Investment Buckets</h3>
                  <span className="bg-slate-200 text-slate-600 text-xs font-bold px-2 py-1 rounded">{activeBuckets.length} Active</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {activeBuckets.map((bucket, i) => (
                    <div key={i} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-slate-900">{bucket.title}</h4>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${marketOpen ? 'bg-green-600 text-white' : 'bg-slate-300 text-slate-600'}`}>
                          {marketOpen ? 'Active' : 'Closed'}
                        </span>

                      </div>
                      <p className="text-xs text-slate-500 mb-4">{bucket.subtitle}</p>

                      <div className="flex justify-between text-sm mb-4">
                        <div>
                          <p className="text-slate-400 text-xs">Invested</p>
                          <p className="font-semibold text-slate-900">₹{bucket.invested.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-slate-400 text-xs">Current Value</p>
                          <p className="font-semibold text-slate-900">₹{bucket.current.toLocaleString('en-IN')}</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-xs mb-4">
                        <span className={`font-bold ${bucket.isProfit ? 'text-green-600' : 'text-red-500'}`}>
                          {bucket.isProfit ? <TrendingUp className="w-3 h-3 inline mr-1" /> : <TrendingDown className="w-3 h-3 inline mr-1" />}
                          {bucket.roi} ROI
                        </span>
                        <span className="text-slate-400 flex items-center gap-1">
                          📅 {bucket.expiry || 'Open'}
                        </span>
                      </div>

                      <button className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 flex items-center justify-center gap-2 transition-colors">
                        <Eye className="w-4 h-4" /> View Details
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* --- NEW INTRADAY UI --- */
            <IntradayOverview user={user} apiUrl={API_URL} />
          )}

        </div>
      </div>
    </div>
  );
};

export default DashboardPage;