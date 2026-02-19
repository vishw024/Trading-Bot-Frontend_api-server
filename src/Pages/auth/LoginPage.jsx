// import React, { useState } from "react";
// import { AlertCircle, Loader } from "lucide-react";
// import Logo from "../../components/ui/logo.svg";
// import Button from "../../components/ui/Button";
// import { useAuth } from "../../context/AuthContext";
// import SignupPage from "./SignupPage";
// import { useNavigate } from "react-router-dom";

// const LoginPage = () => {
//   const { login, authError } = useAuth();
//   const navigate = useNavigate();

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [formLoading, setFormLoading] = useState(false);
//   const [showSignup, setShowSignup] = useState(false);

//   if (showSignup) {
//     return <SignupPage onSwitchToLogin={() => setShowSignup(false)} />;
//   }

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setFormLoading(true);

//     const result = await login(email, password);

//     setFormLoading(false);

//     if (result.success) {
//       navigate("/"); // redirect after successful login
//     }
//   };

//   return (
//     <div className="min-h-screen bg-[#F3F6F8] flex items-center justify-center p-4 font-sans">
//       <div className="bg-white rounded-2xl border-2 border-gray-300 shadow-xl shadow-slate-200/50 w-full max-w-[450px] p-8 md:p-10">
//         <div className="flex flex-col items-center mb-8">
//           <div className="flex items-center justify-center mb-4 shadow-green-500/30 shadow-lg rounded-full">
//             <img src={Logo} className="w-14 h-14" alt="Logo" />
//           </div>
//           <h1 className="text-2xl font-bold text-slate-900">
//             Welcome to Trading Bot
//           </h1>
//           <p className="text-gray-500 mt-2.5">
//             AI-powered stock investments made simple
//           </p>
//         </div>

//         {authError && (
//           <div className="mb-6 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-600 text-sm">
//             <AlertCircle className="w-4 h-4" />
//             {authError}
//           </div>
//         )}

//         <form onSubmit={handleSubmit}>
//           <div className="mb-4">
//             <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5">
//               Email or Username
//             </label>
//             <input
//               id="email"
//               type="text"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               disabled={formLoading}
//               className="w-full bg-slate-50 border border-slate-200 text-sm rounded-lg p-3"
//               required
//               placeholder="User or Email"
//               aria-label="Email or username"
//             />
//           </div>

//           <div className="mb-4">
//             <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1.5">
//               Password
//             </label>
//             <input
//               id="password"
//               type="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               disabled={formLoading}
//               className="w-full bg-slate-50 border border-slate-200 text-sm rounded-lg p-3"
//               required
//               placeholder="Password"
//               aria-label="Password"
//             />
//           </div>

//           <Button type="submit" className="mb-4 w-full cursor-pointer" disabled={formLoading}>
//             {formLoading ? (
//               <span className="flex items-center justify-center gap-2">
//                 <Loader className="w-4 h-4 animate-spin" />
//                 Signing in...
//               </span>
//             ) : (
//               "Sign In"
//             )}
//           </Button>

//           <p className="text-center text-sm text-slate-600">
//             Don’t have an account?{" "}
//             <button
//               type="button"
//               onClick={() => setShowSignup(true)}
//               className="text-green-600 font-semibold hover:underline cursor-pointer"
//               disabled={formLoading}
//             >
//               Sign up
//             </button>
//           </p>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default LoginPage;








import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import Logo from '../../components/ui/logo.svg';
import Button from '../../components/ui/Button';

const LoginPage = ({ onLogin, error }) => {
  // State to capture inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Send email and password back to App.jsx
    onLogin(email, password);
  };

  // Reusing your exact styles
  const labelStyle = "block text-sm font-semibold text-slate-700 mb-1.5";
  const inputStyle = "w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 block p-3 transition-colors";

  return (
    <div className="min-h-screen bg-[#F3F6F8] flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-2xl border-2 border-gray-300 shadow-xl shadow-slate-200/50 w-full max-w-[450px] p-8 md:p-10">
        
        <div className="flex flex-col items-center mb-8">
          <div className='flex items-center justify-center mb-4 shadow-green-500/30 shadow-lg rounded-full'>
            <img src={Logo} className='w-14 h-14' alt="Logo" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome to Trading Bot</h1>
          <div className='mt-2.5'>
            <p className="text-gray-500">AI-powered stock investments made simple</p>
          </div>
        </div>

        {/* Error Message Display */}
        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email Input */}
          <div className="mb-4">
            <label className={labelStyle}>Email</label>
            <input 
              type="email" 
              placeholder="UserId"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputStyle}
              required
            />
          </div>

          {/* Password Input */}
          <div className="mb-4">
            <label className={labelStyle}>Password</label>
            <input 
              type="password" 
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputStyle}
              required
            />
          </div>

          <Button type="submit" className="mb-4 w-full">
            Sign In to Dashboard
          </Button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6">
          Authorized personnel only. <br/>Contact IT support for access issues.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;