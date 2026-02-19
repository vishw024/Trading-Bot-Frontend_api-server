import React from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { isMarketClosed, getISTDate } from '../../utils/date';

// --- 1. Page Layout & Header ---
export const PageLayout = ({ title, displayDate, isToday, children }) => (
  <div className="bg-[#F3F6F8] min-h-screen p-4 sm:p-6 md:p-8 font-sans">
    <Toaster position="top-right" />
    <div className="max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">{title}</h1>
      <p className="text-slate-500 mb-6">
        Viewing data for:{" "}
        <span className="font-medium">
          {displayDate || "Loading..."}
          {isToday ? (
            <span className="ml-2 text-black border border-black bg-white rounded-sm px-1.5 pb-1 font-semibold">(today)</span>
          ) : (
            <span className="ml-2 text-black border border-black bg-white rounded-sm px-1.5 pb-1 font-semibold">(Previous data)</span>
          )}
        </span>
      </p>
      {children}
    </div>
  </div>
);

// --- 2. Date Picker Section ---
// export const DateFilter = ({ selectedDate, onChange, maxDate }) => (
//   <div className="mb-6">
//     <label className="text-sm font-medium text-slate-700 mb-1 block">Select Date:</label>
//     <div className="flex gap-4 items-center">
//       <input
//         type="date"
//         value={selectedDate || ""}
//         onChange={onChange}
//         max={maxDate}
//         className="w-40 px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
//       />
//     </div>
//   </div>
// );

export const DateFilter = ({ selectedDate, onChange }) => (
  <div className="mb-6">
    <label className="text-sm font-medium text-slate-700 mb-1 block">Select Date:</label>
    <div className="flex gap-4 items-center">
      <DatePicker
        // If selectedDate is a string "YYYY-MM-DD", convert it to a Date object for the picker
        selected={selectedDate ? new Date(selectedDate + "T00:00:00+05:30") : null}
        onChange={onChange}
        maxDate={getISTDate()}
        filterDate={(date) => !isMarketClosed(date)} // This greys out weekends/holidays
        placeholderText="Select Trading Date"
        dateFormat="yyyy-MM-dd"
        className="w-40 px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        isClearable
      />
    </div>
  </div>
);

// --- 3. Summary/Stats Panel (For Orders & Positions) ---
export const SummaryPanel = ({ items }) => (
  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-wrap gap-4 justify-between items-center">
    {items.map((item, idx) => (
      <div key={idx} className={`text-lg ${item.colorClass || 'text-slate-700'}`}>
        {item.label}
        <span className="font-bold pl-2 text-3xl">{item.value}</span>
      </div>
    ))}
  </div>
);

// --- 4. Search & Filter Bar ---
export const FilterBar = ({ searchTerm, onSearchChange, searchPlaceholder = "Search...", children }) => (
  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6">
    <div className="flex flex-col md:flex-row gap-3 items-center">
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={searchTerm}
          onChange={onSearchChange}
          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm"
        />
      </div>
      {children}
    </div>
  </div>
);

// 5. Data Table Container (Handles Card, Loading, Empty, Pagination)
export const DataTableContainer = ({
  title,
  subtitle,
  loading,
  isEmpty,
  columns,
  currentPage,
  onPageChange,
  isNextDisabled,
  children
}) => (
  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
    <div className="p-5 border-b border-slate-100">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
    </div>

    <div className="overflow-x-auto">
      {loading ? (
        <div className="p-10 text-center text-slate-500">Loading...</div>
      ) : isEmpty ? (
        <div className="p-10 text-center text-slate-500">No data found.</div>
      ) : (
        <>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-white">
                {columns.map((col, idx) => (
                  <th key={idx} className={`p-4 text-xs font-semibold text-slate-500 uppercase tracking-wide ${col.align === 'right' ? 'text-right' : ''}`}>
                    {col.label || col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {children}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="flex justify-center items-center gap-4 mt-4 p-4">
            <button
              disabled={currentPage === 1}
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              className="px-3 py-1 rounded bg-slate-200 disabled:opacity-50 text-sm font-medium"
            >
              Previous
            </button>
            <span className="text-sm">Page {currentPage}</span>
            <button
              disabled={isNextDisabled}
              onClick={() => onPageChange(currentPage + 1)}
              className="px-3 py-1 rounded bg-slate-200 disabled:opacity-50 text-sm font-medium"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  </div>
);