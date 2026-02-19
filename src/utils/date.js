import { toZonedTime, format } from 'date-fns-tz';

const IST_TIMEZONE = 'Asia/Kolkata';

// NSE/BSE Holiday List 2026 (Hardcoded as requested by CEO)
const MARKET_HOLIDAYS_2026 = [
    "2026-01-26", "2026-03-03", "2026-03-26", "2026-03-31", 
    "2026-04-03", "2026-04-14", "2026-05-01", "2026-05-28",
    "2026-06-26", "2026-09-14", "2026-10-02", "2026-10-20",
    "2026-11-10", "2026-11-24", "2026-12-25"
];

// Returns current time in IST
export const getISTDate = () => toZonedTime(new Date(), IST_TIMEZONE);

// Convert UTC timestamp string to IST time (HH:mm)
export const getISTTime = (timestamp) => {
    if (!timestamp) return "-";

    // Ensure JS treats this timestamp as UTC
    const dateObj = new Date(timestamp + 'Z'); // 'Z' ensures UTC

    // Convert to IST timezone
    const istDate = toZonedTime(dateObj, IST_TIMEZONE);

    // Format as hh:mm AM/PM
    return format(istDate, 'hh:mm a', { timeZone: IST_TIMEZONE });
};


// Returns YYYY-MM-DD string in IST
export const getISTDateString = (date = new Date()) => {
    // Important: if date is already a string, convert to Date object first
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return format(toZonedTime(dateObj, IST_TIMEZONE), 'yyyy-MM-dd');
};

// Used by DatePicker to disable weekends/holidays
export const isMarketClosed = (date) => {
    const zonedDate = toZonedTime(date, IST_TIMEZONE);
    const day = zonedDate.getDay(); 
    const dateStr = format(zonedDate, 'yyyy-MM-dd');

    const isWeekend = (day === 0 || day === 6); 
    const isHoliday = MARKET_HOLIDAYS_2026.includes(dateStr);

    return isWeekend || isHoliday;
};

// Used in OrdersPage table to format time
export const getRawTime = (timestamp) => {
    if (!timestamp) return "-";

    if (timestamp && !timestamp.includes("T")) {
        timestamp = timestamp.replace(" ", "T");
    }
    
    const timePart = timestamp.split("T")[1];
    if (!timePart) return "-";
    const cleanTime = timePart.split("+")[0].replace("Z", "");
    const [hh, mm, ss] = cleanTime.split(":").map(Number);
    if (isNaN(hh)) return "-";
    const hour12 = hh % 12 || 12;
    const period = hh >= 12 ? "PM" : "AM";
    return `${hour12.toString().padStart(2, "0")}:${mm.toString().padStart(2, "0")}${ss !== undefined ? `:${ss.toString().padStart(2, "0")}` : ""} ${period}`;
};