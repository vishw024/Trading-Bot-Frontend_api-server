import React, { useEffect, useState, useMemo } from "react";
import { toast } from "react-hot-toast";
import ExportCSV from "../../components/features/ExportCSV";
// import { getISTDate, getISTDateString, getRawTime, isWeekendIST } from "../../utils/date";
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

const OrdersPage = ({ user }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [txnFilter, setTxnFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 20;
    const [selectedDate, setSelectedDate] = useState(null);
    const [displayDate, setDisplayDate] = useState(null);
    const [totals, setTotals] = useState({ totalOrders: 0, totalBuy: 0, totalSell: 0, totalQty: 0 });
    // const USER_ID = user?.user_id || "786";
    const USER_ID = user?.client_id || "786";

    const fetchOrders = async (date = null) => {
        if (!USER_ID) return;

        setLoading(true);
        try {
            const today = getISTDateString();
            let fetchDate = date || today;
            let responseData = null;
            let tries = 0;

            while (!responseData && tries < 7) {
                const url =
                    // `${API_URL}/orders?user_id=${USER_ID}&date=${fetchDate}&page=${currentPage}&limit=${pageSize}` +
                    `${API_URL}/orders?client_id=${USER_ID}&date=${fetchDate}&page=${currentPage}&limit=${pageSize}` +
                    (searchTerm ? `&tradingsymbol=${searchTerm}` : "") +
                    (searchTerm ? `&symbol=${searchTerm}` : "") +
                    (txnFilter !== "ALL" ? `&trade_type=${txnFilter}` : "") +
                    // (searchTerm ? `&tradingsymbol=${searchTerm}` : "") +
                    // (txnFilter !== "ALL" ? `&transaction_type=${txnFilter}` : "") +
                    (statusFilter !== "ALL" ? `&status=${statusFilter}` : "");


                const res = await fetch(url);
                if (!res.ok) break;
                const data = await res.json();
                if (data.orders?.length) {
                    responseData = data;
                    break;
                } else {
                    const prev = new Date(fetchDate + "T00:00:00+05:30");
                    prev.setDate(prev.getDate() - 1);
                    fetchDate = getISTDateString(prev);
                    tries++;
                }
            }

            setDisplayDate(fetchDate);

            if (responseData) {
                setOrders(responseData.orders);
                setTotals({
                    totalOrders: responseData.totalOrders,
                    totalBuy: responseData.totalBuy,
                    totalSell: responseData.totalSell,
                    totalQty: responseData.totalQty,
                });
            } else {
                setOrders([]);
                setTotals({ totalOrders: 0, totalBuy: 0, totalSell: 0, totalQty: 0 });
            }
        } catch (err) {
            console.error("Error fetching orders", err);
        }
        setLoading(false);
    };

    useEffect(() => {
        if (!USER_ID) return;

        fetchOrders(selectedDate);
        if (isMarketHours()) {
            const interval = setInterval(() => fetchOrders(selectedDate), 30000);
            return () => clearInterval(interval);
        }
    }, [USER_ID, currentPage, selectedDate, searchTerm, txnFilter, statusFilter]);

    // const handleDateChange = (e) => {
    //     const date = e.target.value;
    //     if (!date) return;
    //     if (isWeekendIST(date)) return toast.error("Cannot select a weekend!");
    //     if (new Date(date + "T00:00:00+05:30") > getISTDate()) return toast.error("Cannot select a future date!");
    //     setSelectedDate(date);
    // };

    // const visibleOrders = useMemo(() =>
    //     orders.filter(o => o.tradingsymbol.toLowerCase().includes(searchTerm.toLowerCase())), [orders, searchTerm]
    // );

    const handleDateChange = (date) => {
        if (!date) {
            setSelectedDate(null);
            return;
        }

        // Convert the picked Date object back to "YYYY-MM-DD" string for your API
        const formattedDate = getISTDateString(date);
        setSelectedDate(formattedDate);
    };

    const visibleOrders = useMemo(
        () =>
            orders.filter(o =>
                (o.symbol || o.tradingsymbol || "")
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase())
            ),
        [orders, searchTerm]
    );


    const formatCurrency = (v) => (v == null || v === "-") ? "-" : new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);

    const summaryItems = [
        { label: "Total Orders:", value: totals.totalOrders },
        { label: "Total Buy:", value: totals.totalBuy, colorClass: "text-green-700" },
        { label: "Total Sell:", value: totals.totalSell, colorClass: "text-red-600" },
        { label: "Total Qty:", value: totals.totalQty, colorClass: "text-blue-700" },
    ];

    const columns = [
        // "Trading Symbol", "Txn Type", "Order Type", "Status", "Order Time", "Variety", "Exchange",
        // "Validity", "Product", "Qty", "Price", "Trigger Price", "Avg Price"

        "Symbol",
        "Trade Type",
        "Status",
        "Execution Time",
        "Exchange",
        "Qty",
        "Price",
    ];

    return (
        <PageLayout
            title="Orders History"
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
                <ExportCSV user={user} exportType="orders" />
            </div>

            <FilterBar
                searchTerm={searchTerm}
                onSearchChange={(e) => setSearchTerm(e.target.value)}
                searchPlaceholder="Search by symbol..."
            >
                <div className="flex flex-col sm:flex-row gap-3">
                    <div>
                        <label className="text-md font-semibold text-slate-600 mr-2">Status:</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-slate-50 py-2.5 px-2.5 border border-slate-200 rounded-lg text-sm"
                        >
                            <option value="ALL">All</option>
                            <option value="EXECUTED">Executed</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-md font-semibold text-slate-600 mr-2">Transaction:</label>
                        <select
                            value={txnFilter}
                            onChange={(e) => setTxnFilter(e.target.value)}
                            className="bg-slate-50 py-2.5 px-2.5 border border-slate-200 rounded-lg text-sm"
                        >
                            <option value="ALL">All</option>
                            <option value="BUY">Buy</option>
                            <option value="SELL">Sell</option>
                        </select>
                    </div>
                </div>
            </FilterBar>

            <DataTableContainer
                title="Order Details"
                loading={loading}
                isEmpty={visibleOrders.length === 0}
                columns={columns}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                isNextDisabled={orders.length < pageSize}
            >
                {visibleOrders.map((row, i) => {
                    // Normalize the trade type value (handle buy/sell, uppercase/lowercase)
                    const tradeType = row.trade_type || row.transaction_type || "";
                    const isBuy = tradeType.toLowerCase() === "buy";

                    return (
                        <tr key={i} className="hover:bg-slate-50 transition">

                            {/* COLUMN 1: SYMBOL (Was incorrectly showing Trade Type before) */}
                            <td className="p-4 font-semibold text-slate-700">
                                {row.symbol || row.tradingsymbol || "-"}
                            </td>

                            {/* COLUMN 2: TRADE TYPE */}
                            <td className={`p-4 font-bold ${isBuy ? "text-green-600" : "text-red-600"}`}>
                                {tradeType.toUpperCase() || "-"}
                            </td>

                            {/* COLUMN 3: STATUS */}
                            <td className="p-4">
                                <span className="px-2 py-1 bg-slate-100 rounded text-xs font-semibold">
                                    {row.status || "EXECUTED"}
                                </span>
                            </td>

                            {/* COLUMN 4: EXECUTION TIME */}
                            <td className="p-4 text-slate-500">
                                {getRawTime(row.order_execution_time || row.order_timestamp)}
                            </td>

                            {/* COLUMN 5: EXCHANGE */}
                            <td className="p-4">{row.exchange}</td>

                            {/* COLUMN 6: QTY */}
                            <td className="p-4 font-medium">{row.quantity}</td>

                            {/* COLUMN 7: PRICE */}
                            <td className="p-4 font-mono">
                                {formatCurrency(row.price || row.average_price)}
                            </td>
                            {/* <td className="p-4">{row.order_type}</td>

                            <td className="p-4">{row.variety}</td>

                            <td className="p-4">{row.validity}</td>

                            <td className="p-4">{row.product}</td>

                            <td className="p-4">{formatCurrency(row.trigger_price)}</td>

                            <td className="p-4">{formatCurrency(row.average_price)}</td> */}
                        </tr>
                    );
                })}
            </DataTableContainer>
        </PageLayout>
    );
};

export default OrdersPage;