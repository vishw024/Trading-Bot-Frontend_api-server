// import React from "react";
// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import { useAuth } from "./context/AuthContext";
// import Navbar from "./components/layout/Navbar.jsx";
// import LoginPage from "./Pages/auth/LoginPage.jsx";
// import DashboardPage from "./Pages/dashboard/DashboardPage.jsx";
// import AIPicksPage from "./Pages/ai-picks/AIPicksPage.jsx";
// import BucketsPage from "./Pages/buckets/BucketsPage.jsx";
// import BucketDetailPage from "./Pages/buckets/BucketDetailPage.jsx";
// import SignalsPage from "./Pages/signals/SignalsPage.jsx";
// import OrdersPage from "./Pages/orders/OrdersPage.jsx";
// import PositionsPage from "./Pages/positions/PositionsPage.jsx";
// import StockPickerPage from "./Pages/buckets/StockPickerPage.jsx";

// export default function App() {
//   const { user, logout, loading } = useAuth();

//   if (loading) return <div>Loading...</div>;

//   return (
//     <BrowserRouter>
//       {!user ? (
//         <Routes>
//           <Route path="*" element={<LoginPage />} />
//         </Routes>
//       ) : (
//         <div className="min-h-screen bg-white font-sans text-slate-900">
//           <Navbar onLogout={logout} user={user} />
//           <Routes>
//             <Route path="/" element={<DashboardPage />} />
//             <Route path="/buckets" element={<BucketsPage />} />
//             <Route path="/stock-picker" element={<StockPickerPage />} />
//             <Route path="/ai-picks" element={<AIPicksPage />} />
//             <Route path="/signals" element={<SignalsPage />} />
//             <Route path="/start-investment" element={<BucketDetailPage />} />
//             <Route path="/orders" element={<OrdersPage />} />
//             <Route path="/positions" element={<PositionsPage />} />
//             <Route path="*" element={<Navigate to="/" replace />} />
//           </Routes>
//         </div>
//       )}
//     </BrowserRouter>
//   );
// }





import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/layout/Navbar.jsx';
import LoginPage from './Pages/auth/LoginPage.jsx';
import DashboardPage from './Pages/dashboard/DashboardPage.jsx';
import AIPicksPage from './Pages/ai-picks/AIPicksPage.jsx';
import BucketsPage from './Pages/buckets/BucketsPage.jsx';
import BucketDetailPage from './Pages/buckets/BucketDetailPage.jsx';
import SignalsPage from './Pages/signals/SignalsPage.jsx';
import OrdersPage from './Pages/orders/OrdersPage.jsx';
import PositionsPage from './Pages/positions/PositionsPage.jsx';
import StockPickerPage from './Pages/buckets/StockPickerPage.jsx';

const USERS = [
  {
    email: import.meta.env.VITE_USER_1_EMAIL,
    password: import.meta.env.VITE_USER_1_PASSWORD,
    client_id: 786
  },
  {
    email: import.meta.env.VITE_USER_2_EMAIL,
    password: import.meta.env.VITE_USER_2_PASSWORD,
    client_id: 787
  }
];

export default function App() {
  const [user, setUser] = useState(null);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) setUser(storedUser);
  }, []);

  const handleLogin = (email, password) => {
    const matchedUser = USERS.find(
      (u) => u.email === email && u.password === password
    );

    if (matchedUser) {
      setUser(matchedUser);
      localStorage.setItem("authToken", "5gt31yz3nrwpzbuzpzZyFpeRXz0PJxtFpULCu32yoNvZBgDZ");
      localStorage.setItem("user", JSON.stringify(matchedUser));
      setLoginError('');
    } else {
      setLoginError("Invalid credentials. Please try again.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    setUser(null);
    // setTokenSaved(false);
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} error={loginError} />;
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-white font-sans text-slate-900">
        <Navbar onLogout={handleLogout} user={user} />

        <Routes>
          <Route path="/" element={<DashboardPage user={user} />} />
          <Route path="/buckets" element={<BucketsPage user={user} />} />
          <Route path="/stock-picker" element={<StockPickerPage />} />
          <Route path="/ai-picks" element={<AIPicksPage />} />
          <Route path="/signals" element={<SignalsPage user={user} />} />
          <Route path="/start-investment" element={<BucketDetailPage user={user} />} />
          <Route path="/orders" element={<OrdersPage user={user} />} />
          <Route path="/positions" element={<PositionsPage user={user} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
