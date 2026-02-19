import React, { useState } from 'react';
import { toast } from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const ExportXlxs = ({ user, selectedDate, exportType, label }) => {
    const [downloading, setDownloading] = useState(false);

    const getDateParam = () => {
        if (selectedDate) return selectedDate;
        const today = new Date();
        return today.toISOString().split('T')[0];
    };

    const handleExport = async () => {
        // Fallback for ID if user object is missing props
        const clientId = user?.client_id || "786"; 
        const dateParam = getDateParam();
        
        setDownloading(true);
        let endpoint = "";

        // Determine endpoint based on type
        switch (exportType) {
            case "margins":
                endpoint = `/export/margins-snapshot?client_id=${clientId}&date=${dateParam}`;
                break;
            case "margin_tracking": 
                endpoint = `/export/margin-tracking?client_id=${clientId}&date=${dateParam}`;
                break;
            case "tracking":
                endpoint = `/export/order-tracking?date=${dateParam}`; 
                break;
            default:
                toast.error("Unknown export type");
                setDownloading(false);
                return;
        }

        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'GET',
            });

            if (!response.ok) throw new Error("Export failed");

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${exportType}_${dateParam}.xlsx`; 
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
            
            toast.success(`${label || exportType} downloaded!`);
        } catch (error) {
            console.error(error);
            toast.error("Failed to download file");
        } finally {
            setDownloading(false);
        }
    };

    return (
        <button
            onClick={handleExport}
            disabled={downloading}
            className={`flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-md transition-all shadow-sm ${downloading ? 'opacity-70 cursor-wait' : ''}`}
        >
            {/* Excel Icon */}
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-600">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="8" y1="13" x2="16" y2="13"></line>
                <line x1="8" y1="17" x2="16" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
            {downloading ? "Generating..." : (label || "Export Excel")}
        </button>
    );
};

export default ExportXlxs;