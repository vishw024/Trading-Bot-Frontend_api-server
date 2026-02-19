import React, { useState, useEffect, useRef } from 'react';
import { X, TrendingUp, TrendingDown } from 'lucide-react';

//adding api
const CHART_DATA = [
  { time: '09:30', price: 2880 },
  { time: '10:00', price: 2890 },
  { time: '10:30', price: 2895 },
  { time: '11:00', price: 2885 },
  { time: '11:30', price: 2900 },
  { time: '12:00', price: 2910 },
  { time: '12:30', price: 2892 }, 
  { time: '13:00', price: 2905 },
  { time: '13:30', price: 2915 },
  { time: '14:00', price: 2920 },
];

const StockDetailModal = ({ stock, onClose }) => {
  const [hoveredData, setHoveredData] = useState(null);
  const [animateChart, setAnimateChart] = useState(false);
  const graphRef = useRef(null);

  useEffect(() => {
    setTimeout(() => setAnimateChart(true), 100);
  }, []);

  // --- CHART SETTINGS
  const width = 500;
  const height = 250;
  const padding = 40;
  
  const minPrice = Math.min(...CHART_DATA.map(d => d.price)) - 50;
  const maxPrice = Math.max(...CHART_DATA.map(d => d.price)) + 50;
  
  // Helper functions to plot points
  const getX = (index) => padding + (index / (CHART_DATA.length - 1)) * (width - 2 * padding);
  const getY = (price) => height - padding - ((price - minPrice) / (maxPrice - minPrice)) * (height - 2 * padding);

  // Create the line path
  const pathD = CHART_DATA.map((d, i) => 
    `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.price)}`
  ).join(' ');

  const pathLength = 1000; 

  // converts the mouse position (screen pixels) into SVG coordinates accurately
  const clientXtoSvgX = (clientX) => {
    const svg = graphRef.current?.querySelector("svg");
    if (!svg) return 0;

    const pt = svg.createSVGPoint();
    pt.x = clientX;
    const svgP = pt.matrixTransform(svg.getScreenCTM().inverse());
    return svgP.x;
  };

  const handleMouseMove = (e) => {
    if (!graphRef.current) return;

    // 1. Get the exact X position inside the SVG coordinate system
    const svgX = clientXtoSvgX(e.clientX);
    
    // 2. Find the closest data point to that X position
    let closest = CHART_DATA[0];
    let minDiff = Math.abs(svgX - getX(0));

    CHART_DATA.forEach((d, i) => {
      const pointX = getX(i);
      const diff = Math.abs(svgX - pointX);
      if (diff < minDiff) {
        minDiff = diff;
        closest = d;
      }
    });

    setHoveredData({ ...closest, x: getX(CHART_DATA.indexOf(closest)), y: getY(closest.price) });
  };

  const isBuy = stock.signal === 'Buy';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* HEADER */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-start">
          <div className="flex gap-3">
             <div className={`mt-1 p-2 rounded-lg ${isBuy ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                {isBuy ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
             </div>
             <div>
               <div className="flex items-center gap-2">
                 <h2 className="text-xl font-bold text-slate-900">{stock.ticker} - {stock.name}</h2>
               </div>
               <p className="text-slate-500">{stock.strategy}</p>
             </div>
          </div>
          <button onClick={onClose} className="px-4 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
            Close
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* CHART AREA */}
          <div>
            <h3 className="font-bold text-slate-900 mb-6">Price Chart with Signal</h3>
            
            <div 
              className="relative bg-white rounded-xl border border-dashed border-slate-200"
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setHoveredData(null)}
              ref={graphRef}
            >
               {/* TOOLTIP */}
               {hoveredData && (
                 <div 
                    className="absolute z-10 bg-white shadow-lg border border-slate-200 p-3 rounded-lg pointer-events-none transform -translate-x-1/2 -translate-y-[120%]"
                    style={{ left: hoveredData.x, top: hoveredData.y }}
                 >
                    <p className="text-xs font-semibold text-slate-500 mb-1">{hoveredData.time}</p>
                    <p className="text-sm font-bold text-blue-600">price : {hoveredData.price}</p>
                    <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-b border-r border-slate-200 transform rotate-45"></div>
                 </div>
               )}

               <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
                  {/* Dashed Grid Lines */}
                  {[0, 1, 2, 3, 4].map(i => (
                    <line 
                      key={i}
                      x1={padding} 
                      y1={padding + i * ((height - 2*padding)/4)} 
                      x2={width - padding} 
                      y2={padding + i * ((height - 2*padding)/4)} 
                      stroke="#e2e8f0" 
                      strokeWidth="1" 
                      strokeDasharray="4 4"
                    />
                  ))}

                   {/* Y-Axis Labels */}
                  {[maxPrice, (maxPrice+minPrice)/2 + (maxPrice-minPrice)/4, (maxPrice+minPrice)/2, (maxPrice+minPrice)/2 - (maxPrice-minPrice)/4, minPrice].map((val, i) => (
                    <text 
                      key={i} 
                      x={padding - 10} 
                      y={padding + i * ((height - 2*padding)/4) + 4} 
                      textAnchor="end" 
                      className="text-[10px] fill-slate-400 font-mono"
                    >
                      {Math.round(val)}
                    </text>
                  ))}

                  {/* X-Axis Labels */}
                  {CHART_DATA.filter((_, i) => i % 3 === 0).map((d, i) => (
                    <text 
                      key={i}
                      x={getX(CHART_DATA.indexOf(d))}
                      y={height - 10}
                      textAnchor="middle"
                      className="text-[10px] fill-slate-400 font-mono"
                    >
                      {d.time}
                    </text>
                  ))}
                  
                  {/* The Blue Line */}
                  <path 
                    d={pathD} 
                    fill="none" 
                    stroke="#3b82f6" 
                    strokeWidth="2"
                    strokeDasharray={pathLength}
                    strokeDashoffset={animateChart ? 0 : pathLength}
                    style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
                  />

                  {/* Data Points (Dots) */}
                  {CHART_DATA.map((d, i) => (
                    <circle 
                      key={i}
                      cx={getX(i)}
                      cy={getY(d.price)}
                      r="3"
                      fill="white"
                      stroke="#3b82f6"
                      strokeWidth="2"
                      className="transition-opacity duration-300"
                      style={{ opacity: animateChart ? 1 : 0 }}
                    />
                  ))}

                  {/* Active Hover Dot */}
                  {hoveredData && (
                    <circle 
                      cx={hoveredData.x}
                      cy={hoveredData.y}
                      r="5"
                      fill="#3b82f6"
                      stroke="white"
                      strokeWidth="2"
                    />
                  )}
                  
                  {/* Active Hover Line */}
                  {hoveredData && (
                    <line
                      x1={hoveredData.x}
                      y1={padding}
                      x2={hoveredData.x}
                      y2={height - padding}
                      stroke="#94a3b8"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      opacity="0.5"
                    />
                  )}
               </svg>
            </div>
          </div>

          {/* DETAILS AREA */}
          <div className="flex flex-col h-full">
            <div className="mb-8">
               <h3 className="font-bold text-slate-900 mb-4">Signal Details</h3>
               <div className="space-y-4 text-sm">
                  <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                     <span className="text-slate-500">Signal Type</span>
                     <span className={`px-3 py-1 rounded text-xs font-bold ${isBuy ? 'bg-slate-900 text-white' : 'bg-red-600 text-white'}`}>
                        {stock.signal}
                     </span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                     <span className="text-slate-500">Expected Return</span>
                     <span className={`font-bold ${isBuy ? 'text-green-600' : 'text-red-600'}`}>
                        {stock.return}
                     </span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                     <span className="text-slate-500">Confidence Level</span>
                     <span className="font-bold text-slate-800">{stock.confidence}%</span>
                  </div>
               </div>
            </div>

            <div className="mb-6">
               <h3 className="font-bold text-slate-900 mb-3">Strategy Explanation</h3>
               <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                     The <strong>{stock.strategy}</strong> strategy detected a {isBuy ? 'bullish' : 'bearish'} signal based on:
                  </p>
                  <ul className="space-y-2">
                     {['MACD line crossed above signal line', 'RSI moved out of oversold territory', 'Price broke above 20-day moving average', 'Volume confirmation on breakout'].map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                           <div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"></div>
                           <span>{item}</span>
                        </li>
                     ))}
                  </ul>
               </div>
            </div>
            
            <div className="mt-auto">
               <button className="w-full py-3 bg-slate-950 text-white font-semibold rounded-xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10">
                  Add to Watchlist
               </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockDetailModal;