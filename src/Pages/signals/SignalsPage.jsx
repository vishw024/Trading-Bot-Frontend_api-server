import React, { useState, useMemo, useEffect } from 'react';
import { Download, TrendingUp, TrendingDown, Clock, CheckCircle, ChevronDown, BarChart3 } from 'lucide-react';
import { toast } from 'react-hot-toast';
// import { getRawTime } from '../../utils/date';
import { getISTDate, getISTDateString, getRawTime, isMarketClosed } from "../../utils/date";
import { PageLayout, DateFilter, FilterBar, DataTableContainer } from '../../components/common/DataViewComponents'; // Adjust import path

// Keep local specific components
const StatsCard = ({ title, value, icon: Icon, colorClass }) => (
  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
    <div>
      <div className="flex items-center gap-2 text-slate-500 text-sm font-medium mb-2">
        <Icon className="w-4 h-4" />
        {title}
      </div>
      <p className={`text-2xl font-bold ${colorClass}`}>{value}</p>
    </div>
  </div>
);

// Format helpers
function formatDate(isoDate) {
  if (!isoDate) return "-";
  const d = new Date(isoDate);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const year = d.getFullYear();
  return `${month}-${day}-${year}`;
}

function formatSignalsData(data) {
  return data.map(item => ({
    ...item,
    timestamp: item.timestamp,
    date: formatDate(item.timestamp),
    signal: item.signal || "-",
    expected: item.expected || "-",
    price: item.actual || "-",
    confidence: item.confidence || 0,
    duration: item.duration || "-",
  }));
}

const isMarketHours = () => {
  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();
  const minute = now.getMinutes();
  if (day === 0 || day === 6) return false;
  const m = hour * 60 + minute;
  return m >= 540 && m <= 930;
};

const SignalsPage = ({ user }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [signalFilter, setSignalFilter] = useState('All Signals');
  const [sortBy, setSortBy] = useState('Date');
  const [signals, setSignals] = useState([]);
  const [totals, setTotals] = useState({ totalSignals: 0, totalBuy: 0, totalSell: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [displayDate, setDisplayDate] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
  const USER_ID = user?.client_id || "786";
  // const USER_ID = user?.user_id || "786";

  const isWeekend = (dateStr) => {
    const d = new Date(dateStr);
    return d.getDay() === 0 || d.getDay() === 6;
  };

  const fetchSignals = async (date = null) => {
    setLoading(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      let fetchDate = date || today;
      let json = null;
      let tries = 0;

      while ((!json || json.signals?.length === 0) && tries < 7) {
        const url = `${API_URL}/signals?client_id=${USER_ID}&date=${fetchDate}&page=${currentPage}&limit=${pageSize}` +
          // const url = `${API_URL}/signals?user_id=${USER_ID}&date=${fetchDate}&page=${currentPage}&limit=${pageSize}` +
          `${searchTerm ? `&ticker=${searchTerm}` : ""}` +
          `${signalFilter !== "All Signals" ? `&signal_type=${signalFilter === "Buy Signals" ? "BUY" : "SELL"}` : ""}`;

        const res = await fetch(url);
        if (!res.ok) break;
        json = await res.json();
        if (!json || json.signals.length === 0) {
          const prev = new Date(fetchDate);
          prev.setDate(prev.getDate() - 1);
          fetchDate = prev.toISOString().split("T")[0];
          tries++;
        }
      }

      setDisplayDate(fetchDate);
      setSignals(formatSignalsData(json?.signals || []));
      setTotals({
        totalSignals: json?.totalSignals || 0,
        totalBuy: json?.totalBuy || 0,
        totalSell: json?.totalSell || 0
      });
    } catch (err) {
      console.error("Error fetching signals", err);
    }
    setLoading(false);
  };

  const handleDateChange = (date) => {
    if (!date) {
      setSelectedDate(null);
      return;
    }

    // Convert the picked Date object back to "YYYY-MM-DD" string for your API
    const formattedDate = getISTDateString(date);
    setSelectedDate(formattedDate);
  };

  useEffect(() => {
    fetchSignals(selectedDate);
    if (isMarketHours()) {
      const interval = setInterval(() => fetchSignals(selectedDate), 30000);
      return () => clearInterval(interval);
    }
  }, [currentPage, selectedDate, searchTerm, signalFilter]);

  const processedData = useMemo(() => {
    let data = signals.filter(item => {
      const matchesSearch = item.ticker.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSignal = signalFilter === 'All Signals' ||
        (signalFilter === 'Buy Signals' && item.signal.toLowerCase() === 'buy') ||
        (signalFilter === 'Sell Signals' && item.signal.toLowerCase() === 'sell');
      return matchesSearch && matchesSignal;
    });

    return data.sort((a, b) => {
      if (sortBy === 'Date') return new Date(b.timestamp) - new Date(a.timestamp);
      return 0;
    });
  }, [signals, searchTerm, signalFilter, sortBy]);

  const executedCount = totals.totalBuy + totals.totalSell;

  const handleExport = () => {
    const headers = ["Stock,Signal,Strategy,Reco. Price,Target price,Confidence,Date,Time"];
    const rows = processedData.map(item =>
      `${item.ticker},${item.signal},"${item.strategy}",${item.price},${item.expected},${item.confidence}%,${item.date},${item.timestamp}`
    );
    const csv = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csv);
    link.download = "trading_signals.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatCurrency = (value) => {
    if (value === null || value === undefined || value === "-") return "-";
    return new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  };

  const columns = [
    "Stock", "Signal", "Strategy",
    { label: "Reco. Price", align: 'right' },
    { label: "Target Price", align: 'right' },
    "Confidence", "Date", "Time"
  ];

  return (
    <PageLayout
      title="Trading Signals History"
      displayDate={displayDate}
      isToday={displayDate === new Date().toISOString().split("T")[0]}
    >
      {/* <DateFilter
        selectedDate={selectedDate}
        maxDate={new Date().toISOString().split("T")[0]}
        onChange={e => {
          const d = e.target.value;
          if (!isWeekend(d)) setSelectedDate(d);
          else toast.error("Cannot select a holiday!");
        }}
      /> */}
      <DateFilter
        selectedDate={selectedDate}
        onChange={handleDateChange}
      />


      {/* Stats Cards (Unique to Signals Page layout) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Signals" value={totals.totalSignals} icon={BarChart3} colorClass="text-slate-900" />
        <StatsCard title="Success Rate" value={totals.totalSignals ? `${((executedCount / totals.totalSignals) * 100).toFixed(1)}%` : "-"} icon={CheckCircle} colorClass="text-green-600" />
        <StatsCard title="Avg Return" value="+4.2%" icon={TrendingUp} colorClass="text-green-600" />
        <StatsCard title="Executed" value={executedCount} icon={Clock} colorClass="text-slate-900" />
      </div>

      <FilterBar
        searchTerm={searchTerm}
        onSearchChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
        searchPlaceholder="Search stocks..."
      >
        <div className="relative min-w-[140px]">
          <select
            value={signalFilter}
            onChange={e => { setSignalFilter(e.target.value); setCurrentPage(1); }}
            className="w-full appearance-none pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700"
          >
            <option>All Signals</option>
            <option>Buy Signals</option>
            <option>Sell Signals</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>

        <button
          onClick={handleExport}
          className="flex items-center justify-center gap-2 px-6 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
        >
          <Download className="w-4 h-4" />
          Export
        </button>
      </FilterBar>

      <DataTableContainer
        title="Signal History"
        subtitle="Detailed view of all trading signals"
        loading={loading}
        isEmpty={processedData.length === 0}
        columns={columns}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        isNextDisabled={signals.length < pageSize}
      >
        {processedData.map((row, index) => (
          <tr key={`${row.ticker}-${index}`} className="hover:bg-slate-50 transition">
            <td className="p-4">
              <div className="font-bold text-slate-900 text-sm">{row.ticker}</div>
              <div className="text-xs text-slate-500">{row.name}</div>
            </td>
            <td className="p-4">
              {row.signal.toLowerCase() === "buy" ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold text-white bg-green-600">
                  <TrendingUp className="w-3 h-3" /> Buy
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold text-white bg-red-600">
                  <TrendingDown className="w-3 h-3" /> Sell
                </span>
              )}
            </td>
            <td className="p-4 text-sm text-slate-700">{row.strategy}</td>
            <td className="p-4 text-sm font-semibold text-right">{formatCurrency(row.price)}</td>
            <td className={`p-4 text-sm font-semibold text-right ${row.expected === '-' ? 'text-slate-400' : Number(row.expected) >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {row.expected}
            </td>
            <td className="p-4 text-sm font-medium text-slate-700">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${row.confidence >= 80 ? 'bg-green-500' : row.confidence >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`} />
                {row.confidence}%
              </div>
            </td>
            <td className="p-4 text-sm text-slate-600 whitespace-nowrap">{row.date}</td>
            <td className="p-4 text-sm text-slate-600">{getRawTime(row.timestamp)}</td>
          </tr>
        ))}
      </DataTableContainer>
    </PageLayout>
  );
};

export default SignalsPage;