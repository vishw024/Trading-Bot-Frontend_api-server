import React, { useState } from "react";
import { toast } from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const ExportCSV = ({ user, exportType }) => {
    const [apiKey, setApiKey] = useState("");
    const [accessToken, setAccessToken] = useState("");
    const [tokenSaved, setTokenSaved] = useState(() => {
        const savedTokens = JSON.parse(localStorage.getItem("savedTokens") || "{}");
        return !!savedTokens[user.client_id];
    });

    const [exportLoading, setExportLoading] = useState(false);

    if (!user) {
        return <p className="text-red-500">User not found. Please login again.</p>;
    }

    // Save token to backend
    const handleSaveToken = async () => {
        if (!apiKey || !accessToken) {
            toast.error("Please enter both API Key and Access Token");
            return;
        }

        try {
            const res = await fetch(`${API_URL}/export/set-token`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    user_id: String(user.client_id),
                    api_key: apiKey,
                    access_token: accessToken,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success("Token saved successfully!");

                const expiry = getNextISTExpiry();

                const savedTokens = JSON.parse(localStorage.getItem("savedTokens") || "{}");
                savedTokens[user.client_id] = { tokenSaved: true, expiry: expiry.getTime() };
                localStorage.setItem("savedTokens", JSON.stringify(savedTokens));

                setTokenSaved(true);
            } else {
                if (data.detail && Array.isArray(data.detail)) {
                    const msg = data.detail.map(err => `${err.loc.slice(-1)[0]}: ${err.msg}`).join(", ");
                    toast.error(msg);
                } else {
                    toast.error(data.detail || "Failed to save token");
                }
            }
        } catch (err) {
            console.error(err);
            toast.error("Error saving token");
        }
    };

    const getNextISTExpiry = () => {
        const now = new Date();
        const utc = now.getTime() + now.getTimezoneOffset() * 60000;
        const istOffset = 5.5 * 60 * 60000;
        const istNow = new Date(utc + istOffset);

        let expiry = new Date(istNow);
        expiry.setHours(5, 30, 0, 0); // today 5:30 AM IST

        if (istNow > expiry) {
            // If current time is after 5:30 AM, set for next day
            expiry.setDate(expiry.getDate() + 1);
        }

        return new Date(expiry.getTime() - istOffset); // convert back to UTC for localStorage
    };



    // Download CSV
    const handleExport = async () => {
        if (!tokenSaved) {
            toast.error("Please submit API Key and Access Token first");
            return;
        }

        setExportLoading(true);
        try {
            const res = await fetch(`${API_URL}/export/${exportType}/${user.client_id}`);
            const blob = await res.blob();

            if (!res.ok) {
                const data = await res.json();
                if (data.detail && Array.isArray(data.detail)) {
                    const msg = data.detail
                        .map((err) => `${err.loc.slice(-1)[0]}: ${err.msg}`)
                        .join(", ");
                    toast.error(msg);
                } else {
                    toast.error(data.detail || "Failed to export CSV");
                }
                setExportLoading(false);
                return;
            }

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `${exportType}_today.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error(err);
            toast.error("Error exporting CSV");
        } finally {
            setExportLoading(false);
        }
    };

    return (
        <div className="mb-6 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
            {!tokenSaved ? (
                <div className="flex flex-col lg:flex-row gap-3">
                    <div className="flex font-semibold text-slate-700 text-2xl justify-center items-center">
                        Export Orders from zerodha:
                    </div>
                    <input
                        type="text"
                        placeholder="API Key"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        className="border border-slate-300 rounded p-2 flex-1"
                    />
                    <input
                        type="text"
                        placeholder="Access Token"
                        value={accessToken}
                        onChange={(e) => setAccessToken(e.target.value)}
                        className="border border-slate-300 rounded p-2 flex-1"
                    />
                    <button
                        onClick={handleSaveToken}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                        Save Token
                    </button>
                </div>
            ) : (
                <button
                    onClick={handleExport}
                    disabled={exportLoading}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                    {exportLoading
                        ? "Exporting..."
                        : `Export ${exportType.charAt(0).toUpperCase() + exportType.slice(1)} CSV`}
                </button>
            )}
        </div>
    );
};

export default ExportCSV;






// import React, { useState, useEffect } from "react";
// import { toast } from "react-hot-toast";

// const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// const ExportCSV = ({ user, exportType }) => {
//     const [apiKey, setApiKey] = useState("");
//     const [accessToken, setAccessToken] = useState("");
//     const [tokenSaved, setTokenSaved] = useState(false);
//     const [exportLoading, setExportLoading] = useState(false);

//     // Check saved tokens in localStorage when user changes
//     useEffect(() => {
//         if (!user?.user_id) return;
//         const savedTokens = JSON.parse(localStorage.getItem("savedTokens") || "{}");
//         setTokenSaved(!!savedTokens[user.user_id]);
//     }, [user]);

//     if (!user?.user_id) {
//         return <p className="text-red-500">User not found. Please login again.</p>;
//     }

//     // Save token to backend
//     const handleSaveToken = async () => {
//         if (!apiKey || !accessToken) {
//             toast.error("Please enter both API Key and Access Token");
//             return;
//         }

//         try {
//             const res = await fetch(`${API_URL}/export/set-token`, {
//                 method: "POST",
//                 headers: { "Content-Type": "application/json" },
//                 body: JSON.stringify({
//                     user_id: String(user.user_id),
//                     api_key: apiKey,
//                     access_token: accessToken,
//                 }),
//             });

//             const data = await res.json();

//             if (res.ok) {
//                 toast.success("Token saved successfully!");
//                 const expiry = getNextISTExpiry();

//                 const savedTokens = JSON.parse(localStorage.getItem("savedTokens") || "{}");
//                 savedTokens[user.user_id] = { tokenSaved: true, expiry: expiry.getTime() };
//                 localStorage.setItem("savedTokens", JSON.stringify(savedTokens));

//                 setTokenSaved(true);
//             } else {
//                 toast.error(data.detail || "Failed to save token");
//             }
//         } catch (err) {
//             console.error(err);
//             toast.error("Error saving token");
//         }
//     };

//     const getNextISTExpiry = () => {
//         const now = new Date();
//         const utc = now.getTime() + now.getTimezoneOffset() * 60000;
//         const istOffset = 5.5 * 60 * 60000;
//         const istNow = new Date(utc + istOffset);

//         let expiry = new Date(istNow);
//         expiry.setHours(5, 30, 0, 0); // today 5:30 AM IST

//         if (istNow > expiry) expiry.setDate(expiry.getDate() + 1);

//         return new Date(expiry.getTime() - istOffset); // convert back to UTC
//     };

//     // Download CSV
//     const handleExport = async () => {
//         if (!tokenSaved) {
//             toast.error("Please submit API Key and Access Token first");
//             return;
//         }

//         setExportLoading(true);
//         try {
//             const res = await fetch(`${API_URL}/export/${exportType}/${user.user_id}`);
//             if (!res.ok) {
//                 const data = await res.json();
//                 toast.error(data.detail || "Failed to export CSV");
//                 setExportLoading(false);
//                 return;
//             }

//             const blob = await res.blob();
//             const url = window.URL.createObjectURL(blob);
//             const link = document.createElement("a");
//             link.href = url;
//             link.setAttribute("download", `${exportType}_today.csv`);
//             document.body.appendChild(link);
//             link.click();
//             link.remove();
//         } catch (err) {
//             console.error(err);
//             toast.error("Error exporting CSV");
//         } finally {
//             setExportLoading(false);
//         }
//     };

//     return (
//         <div className="mb-6 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
//             {!tokenSaved ? (
//                 <div className="flex flex-col lg:flex-row gap-3">
//                     <div className="flex font-semibold text-slate-700 text-2xl justify-center items-center">
//                         Export Orders from Zerodha:
//                     </div>
//                     <input
//                         type="text"
//                         placeholder="API Key"
//                         value={apiKey}
//                         onChange={(e) => setApiKey(e.target.value)}
//                         className="border border-slate-300 rounded p-2 flex-1"
//                     />
//                     <input
//                         type="text"
//                         placeholder="Access Token"
//                         value={accessToken}
//                         onChange={(e) => setAccessToken(e.target.value)}
//                         className="border border-slate-300 rounded p-2 flex-1"
//                     />
//                     <button
//                         onClick={handleSaveToken}
//                         className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
//                     >
//                         Save Token
//                     </button>
//                 </div>
//             ) : (
//                 <button
//                     onClick={handleExport}
//                     disabled={exportLoading}
//                     className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
//                 >
//                     {exportLoading
//                         ? "Exporting..."
//                         : `Export ${exportType.charAt(0).toUpperCase() + exportType.slice(1)} CSV`}
//                 </button>
//             )}
//         </div>
//     );
// };

// export default ExportCSV;
