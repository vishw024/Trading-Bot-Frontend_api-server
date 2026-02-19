import React, { useEffect, useState, useMemo } from "react";
import { toast } from "react-hot-toast";
import ExportCSV from "../../components/features/ExportCSV";
// import { getISTDateString, isWeekendIST, getISTDate } from "../../utils/date";
import { getISTDate, getISTDateString, getRawTime, isMarketClosed } from "../../utils/date";
import { PageLayout, DateFilter, SummaryPanel, FilterBar, DataTableContainer } from '../../components/common/DataViewComponents';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const isMarketHours = () => {
    const now = getISTDate();
    const day = now.getDay();
    if (day === 0 || day === 6) return false;
    const mins = now.getHours() * 60 + now.getMinutes();
    return mins >= 540 && mins <= 930;
};

const PositionsPage = ({ user }) => {
    const [positions, setPositions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showAllColumns, setShowAllColumns] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 20;
    const USER_ID = user?.client_id || "786";
    // const USER_ID = user?.user_id || "786";
    const [totals, setTotals] = useState({
        totalPositions: 0,
        totalQty: 0,
        // totalPnL: 0, 
        totalInvestment: 0
    });
    const [selectedDate, setSelectedDate] = useState(null);
    const [displayDate, setDisplayDate] = useState(null);

    const fetchPositions = async (date = null) => {
        setLoading(true);
        try {
            const today = getISTDateString();
            let fetchDate = date || today;
            let responseData = null;
            let tries = 0;

            while (!responseData && tries < 7) {
                // const url = `${API_URL}/positions?user_id=${USER_ID}&date=${fetchDate}&page=${currentPage}&limit=${pageSize}` +
                const url = `${API_URL}/positions?client_id=${USER_ID}&date=${fetchDate}&page=${currentPage}&limit=${pageSize}` +
                    (searchTerm ? `&tradingsymbol=${searchTerm}` : "");
                const res = await fetch(url);
                if (!res.ok) break;
                const data = await res.json();
                if (data.positions?.length) { responseData = data; break; }
                const prev = new Date(fetchDate + "T00:00:00+05:30");
                prev.setDate(prev.getDate() - 1);
                fetchDate = getISTDateString(prev);
                tries++;
            }

            setDisplayDate(fetchDate);

            if (responseData) {
                setPositions(responseData.positions);
                setTotals({
                    totalPositions: responseData.totalPositions,
                    totalQty: responseData.totalQty,
                    // totalPnL: responseData.totalPnL,
                    totalInvestment: responseData.totalInvestment
                });
            } else {
                setPositions([]);
                setTotals({
                    totalPositions: 0,
                    totalQty: 0,
                    // totalPnL: 0,
                    totalInvestment: 0
                });
            }
        } catch (err) {
            console.error("Positions fetch error:", err);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchPositions(selectedDate);
        if (isMarketHours()) {
            const interval = setInterval(() => fetchPositions(selectedDate), 30000);
            return () => clearInterval(interval);
        }
    }, [currentPage, selectedDate, searchTerm]);

    // const handleDateChange = (e) => {
    //     const date = e.target.value;
    //     if (!date) return;
    //     if (isWeekendIST(date)) return toast.error("Cannot select a weekend!");
    //     if (new Date(date + "T00:00:00+05:30") > getISTDate()) return toast.error("Cannot select future date!");
    //     setSelectedDate(date);
    // };

    const handleDateChange = (date) => {
        if (!date) {
            setSelectedDate(null);
            return;
        }

        // Convert the picked Date object back to "YYYY-MM-DD" string for your API
        const formattedDate = getISTDateString(date);
        setSelectedDate(formattedDate);
    };

    const visiblePositions = useMemo(() =>
        positions.filter(p => p.tradingsymbol?.toLowerCase().includes(searchTerm.toLowerCase())), [positions, searchTerm]
    );

    const formatCurrency = (v) => (v == null || v === "-") ? "-" : new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);

    const summaryItems = [
        { label: "Total Positions:", value: totals.totalPositions },
        { label: "Total Qty:", value: totals.totalQty, colorClass: "text-blue-700" },
        // { label: "Total PnL:", value: totals.totalPnL.toFixed(2), colorClass: totals.totalPnL >= 0 ? 'text-green-600' : 'text-red-600' },
        { label: "Total Investment:", value: formatCurrency(totals.totalInvestment) }
    ];

    // const baseColumns = ["Trading Symbol", "Exchange", "Product"];
    // const extraColumns = ["Segment", "Qty", "Overnight Qty", "Overnight Price", "Overnight Value", "Avg Price"];
    // const endColumns = ["Last Price", "Value", "PnL", "M2M", "Buy Qty", "Buy Price", "Sell Qty", "Sell Price"];

    const baseColumns = ["Trading Symbol", "Exchange"];
    const extraColumns = ["Qty", "Avg Price"];
    const endColumns = ["Value", "Buy Qty", "Buy Price", "Sell Qty", "Sell Price"];


    const columns = [
        ...baseColumns,
        ...(showAllColumns ? extraColumns : []),
        ...endColumns
    ];

    return (
        <PageLayout
            title="Positions History"
            displayDate={displayDate}
            isToday={displayDate === getISTDateString()}
        >
            {/* <DateFilter
                selectedDate={selectedDate}
                onChange={handleDateChange}
                maxDate={getISTDateString()}
            /> */}

            <DateFilter
                selectedDate={selectedDate}
                onChange={handleDateChange}
            />


            <SummaryPanel items={summaryItems} />

            <div className="mb-6">
                <ExportCSV user={user} exportType="positions" />
            </div>

            <FilterBar
                searchTerm={searchTerm}
                onSearchChange={(e) => setSearchTerm(e.target.value)}
                searchPlaceholder="Search by trading symbol..."
            >
                {/* Column Toggle Switch */}
                <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-600">All</span>
                    <button
                        onClick={() => setShowAllColumns((prev) => !prev)}
                        className={`relative w-12 h-6 rounded-full transition ${showAllColumns ? "bg-green-500" : "bg-slate-300"}`}
                    >
                        <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${showAllColumns ? "translate-x-6" : ""}`}
                        />
                    </button>
                    <span className="text-xs text-slate-500">{showAllColumns ? "ON" : "OFF"}</span>
                </div>
            </FilterBar>

            {/* <DataTableContainer
                title="Position Details"
                loading={loading}
                isEmpty={visiblePositions.length === 0}
                columns={columns}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                isNextDisabled={positions.length < pageSize}
            >
                {visiblePositions.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition">
                        <td className="p-4 font-bold text-slate-900">{row.tradingsymbol}</td>
                        <td className="p-4">{row.exchange}</td>
                        <td className="p-4">{row.product}</td>

                        {showAllColumns && (
                            <>
                                <td className="p-4">{row.segment}</td>
                                <td className="p-4">{row.quantity}</td>
                                <td className="p-4">{row.overnight_quantity}</td>
                                <td className="p-4">{row.overnight_price}</td>
                                <td className="p-4">{row.overnight_value}</td>
                                <td className="p-4">{row.average_price}</td>
                            </>
                        )}

                        <td className="p-4">{row.last_price}</td>
                        <td className="p-4">{formatCurrency(row.value)}</td>
                        <td className={`p-4 font-semibold ${row.pnl >= 0 ? "text-green-600" : "text-red-600"}`}>
                            {formatCurrency(row.pnl)}
                        </td>
                        <td className="p-4">{formatCurrency(row.m2m)}</td>
                        <td className="p-4">{row.buy_quantity}</td>
                        <td className="p-4">{formatCurrency(row.buy_price)}</td>
                        <td className="p-4">{row.sell_quantity}</td>
                        <td className="p-4">{formatCurrency(row.sell_price)}</td>
                    </tr>
                ))}
            </DataTableContainer> */}
            <DataTableContainer
                title="Position Details"
                loading={loading}
                isEmpty={visiblePositions.length === 0}
                columns={columns}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                isNextDisabled={positions.length < pageSize}
            >
                {visiblePositions.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition">
                        <td className="p-4 font-bold text-slate-900">{row.tradingsymbol}</td>
                        <td className="p-4">{row.exchange}</td>

                        {showAllColumns && (
                            <>
                                <td className="p-4">{row.quantity}</td>
                                <td className="p-4">{formatCurrency(row.average_price)}</td>
                            </>
                        )}

                        <td className="p-4">{formatCurrency(row.value)}</td>
                        <td className="p-4">{row.buy_quantity}</td>
                        <td className="p-4">{formatCurrency(row.buy_price)}</td>
                        <td className="p-4">{row.sell_quantity}</td>
                        <td className="p-4">{formatCurrency(row.sell_price)}</td>
                    </tr>

                ))}
            </DataTableContainer>
        </PageLayout>
    );
};

export default PositionsPage;