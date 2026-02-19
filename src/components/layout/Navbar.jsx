// import React, { useState } from "react";
// import { NavLink } from "react-router-dom";
// import {
//   LayoutGrid,
//   Target,
//   TrendingUp,
//   History,
//   CreditCard,
//   LogOut,
//   User,
//   Menu,
//   X,
//   DollarSign,
// } from "lucide-react";
// import Logo from "../ui/logo.svg";
// import TokenModal from "../features/TokenModal";
// import { useRisk } from "../../context/RiskContext";
// import { useAuth } from "../../context/AuthContext";

// const Navbar = () => {
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
//   const { riskLevel } = useRisk();
//   const { user, logout } = useAuth();

//   // Convert ID to readable label
//   const riskLabel =
//     riskLevel === "high"
//       ? "High Risk"
//       : riskLevel === "moderate"
//       ? "Moderate Risk"
//       : "Low Risk";

//   const navLinks = [
//     { name: "Dashboard", icon: LayoutGrid, path: "/" },
//     { name: "Buckets", icon: Target, path: "/buckets" },
//     { name: "AI Picks", icon: TrendingUp, path: "/ai-picks" },
//     { name: "Signals", icon: History, path: "/signals" },
//     { name: "Orders", icon: CreditCard, path: "/orders" },
//     { name: "Positions", icon: DollarSign, path: "/positions" },
//   ];

//   return (
//     <div className="w-full bg-white">
//       <nav className="h-20 mx-auto bg-white max-w-7xl border-b border-slate-100 flex items-center justify-between sticky top-0 z-50">
//         {/* Left Side */}
//         <div className="flex items-center gap-4">
//           <button
//             onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
//             className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
//           >
//             {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
//           </button>
//           <img src={Logo} alt="Trading Bot" className="h-10 w-auto" />
//         </div>

//         {/* Desktop Nav */}
//         <div className="hidden md:flex items-center gap-1 pr-3.5">
//           {navLinks.map((link) => (
//             <NavLink
//               key={link.name}
//               to={link.path}
//               className={({ isActive }) =>
//                 `flex items-center gap-1 px-2 md:px-2 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
//                   isActive
//                     ? "bg-slate-950 text-white shadow-md shadow-slate-900/10"
//                     : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
//                 }`
//               }
//             >
//               {({ isActive }) => (
//                 <>
//                   <link.icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-500"}`} />
//                   {link.name}
//                 </>
//               )}
//             </NavLink>
//           ))}
//         </div>

//         {/* Right Side */}
//         <div className="flex items-center gap-6">
//           <div className="hidden md:block">
//             <TokenModal />
//           </div>
//           <span className="hidden lg:inline-flex bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full">
//             {riskLabel}
//           </span>
//           <div className="flex items-center gap-3 pl-6 border-l border-slate-100">
//             <div className="flex items-center gap-3">
//               <User className="w-6 h-6 text-gray-700" />
//               {/* Show user_id from AuthContext */}
//               <span className="text-sm font-semibold text-slate-700 hidden md:block">
//                 {user?.user_id}
//               </span>
//             </div>
//             <button
//               onClick={logout}
//               className="flex items-center gap-2 ml-4 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
//             >
//               <LogOut className="w-3.5 h-3.5" />
//               <span className="hidden sm:inline">Logout</span>
//             </button>
//           </div>
//         </div>

//         {/* Mobile Menu */}
//         {isMobileMenuOpen && (
//           <div className="md:hidden absolute top-20 left-0 w-full bg-white border-b border-slate-100 shadow-xl px-4 py-4 flex flex-col gap-2 z-40">
//             {navLinks.map((link) => (
//               <NavLink
//                 key={link.name}
//                 to={link.path}
//                 onClick={() => setIsMobileMenuOpen(false)}
//                 className={({ isActive }) =>
//                   `w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
//                     isActive ? "bg-slate-50 text-slate-900" : "text-slate-600"
//                   }`
//                 }
//               >
//                 <link.icon className="w-5 h-5" />
//                 {link.name}
//               </NavLink>
//             ))}
//             <div className="pt-2 mt-2 border-t border-slate-100 flex justify-center">
//               <TokenModal />
//             </div>
//           </div>
//         )}
//       </nav>
//     </div>
//   );
// };

// export default Navbar;





import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  Target,
  TrendingUp,
  History,
  CreditCard,
  LogOut,
  User,
  Menu,
  X,
  DollarSign
} from 'lucide-react';
import Logo from '../ui/logo.svg';
import TokenModal from '../features/TokenModal';
import { useRisk } from '../../context/RiskContext';

const Navbar = ({ onLogout, user }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { riskLevel } = useRisk();

  // Convert ID to readable label
  const riskLabel =
    riskLevel === "high" ? "High Risk" :
    riskLevel === "moderate" ? "Moderate Risk" :
    "Low Risk";

  const navLinks = [
    { name: 'Dashboard', icon: LayoutGrid, path: '/' },
    { name: 'Buckets', icon: Target, path: '/buckets' },
    { name: 'AI Picks', icon: TrendingUp, path: '/ai-picks' },
    { name: 'Signals', icon: History, path: '/signals' },
    { name: 'Orders', icon: CreditCard, path: '/orders' },
    { name: 'Positions', icon: DollarSign, path: '/positions' },
  ];

  return (
    <div className='w-full bg-white'>
      <nav className="h-20 mx-auto bg-white max-w-7xl border-b border-slate-100 flex items-center justify-between sticky top-0 z-50">
        {/* Left Side */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <img src={Logo} alt="Trading Bot" className="h-10 w-auto" />
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1 pr-3.5">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) => `
              flex items-center gap-1 px-2 md:px-2 py-2 rounded-lg text-sm font-medium transition-all duration-200
              ${isActive
                  ? 'bg-slate-950 text-white shadow-md shadow-slate-900/10'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
            `}
            >
              {/* We use a function to check isActive for the icon color too */}
              {({ isActive }) => (
                <>
                  <link.icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  {link.name}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-6">
          <div className="hidden md:block">
            <TokenModal />
          </div>
          <span className="hidden lg:inline-flex bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full">
            {riskLabel}
          </span>
          <div className="flex items-center gap-3 pl-6 border-l border-slate-100">
            <div className="flex items-center gap-3">
              <User className="w-6 h-6 text-gray-700" />
              <span className="text-sm font-semibold text-slate-700 hidden md:block">{user?.client_id}</span>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 ml-4 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile Menu - USING NAVLINK */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 w-full bg-white border-b border-slate-100 shadow-xl px-4 py-4 flex flex-col gap-2 z-40">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) => `
                w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                ${isActive ? 'bg-slate-50 text-slate-900' : 'text-slate-600'}
              `}
              >
                <link.icon className="w-5 h-5" />
                {link.name}
              </NavLink>
            ))}
            <div className="pt-2 mt-2 border-t border-slate-100 flex justify-center">
              <TokenModal />
            </div>
          </div>
        )}
      </nav>
    </div>
  );
};

export default Navbar;
