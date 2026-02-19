// import React, { useState } from "react";
// import { AlertCircle, Loader } from "lucide-react";
// import Logo from "../../components/ui/logo.svg";
// import Button from "../../components/ui/Button";
// import { useAuth } from "../../context/AuthContext";
// import { useNavigate } from "react-router-dom";

// const SignupPage = ({ onSwitchToLogin }) => {
//   const { signup } = useAuth();
//   const navigate = useNavigate();

//   const [username, setUsername] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     const result = await signup(username, email, password);

//     setLoading(false);

//     if (!result.success) {
//       setError(result.message);
//     } else {
//       // Auto-redirect to dashboard after successful signup + login
//       navigate("/dashboard");
//     }
//   };

//   return (
//     <div className="min-h-screen bg-[#F3F6F8] flex items-center justify-center p-4 font-sans">
//       <div className="bg-white rounded-2xl border-2 border-gray-300 shadow-xl shadow-slate-200/50 w-full max-w-[450px] p-8 md:p-10">
//         <div className="flex flex-col items-center mb-8">
//           <img src={Logo} className="w-14 h-14 mb-4" alt="Logo" />
//           <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
//           <p className="text-gray-500 mt-2.5">Start investing with AI</p>
//         </div>

//         {error && (
//           <div
//             className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-600 text-sm"
//             role="alert"
//             aria-live="polite"
//           >
//             <AlertCircle className="w-4 h-4" />
//             {error}
//           </div>
//         )}

//         <form onSubmit={handleSubmit}>
//           <div className="mb-4">
//             <label htmlFor="username" className="block text-sm font-semibold text-slate-700 mb-1.5">
//               Username
//             </label>
//             <input
//               id="username"
//               value={username}
//               onChange={(e) => setUsername(e.target.value)}
//               className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 block p-3 transition-colors"
//               required
//               minLength={3}
//               placeholder="Username"
//               disabled={loading}
//             />
//           </div>

//           <div className="mb-4">
//             <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5">
//               Email
//             </label>
//             <input
//               id="email"
//               type="email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 block p-3 transition-colors"
//               required
//               placeholder="Email Id"
//               disabled={loading}
//             />
//           </div>

//           <div className="mb-6">
//             <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1.5">
//               Password
//             </label>
//             <input
//               id="password"
//               type="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 block p-3 transition-colors"
//               required
//               minLength={6}
//               placeholder="Password"
//               disabled={loading}
//             />
//           </div>

//           <Button type="submit" className="w-full mb-4 cursor-pointer" disabled={loading}>
//             {loading ? (
//               <span className="flex items-center justify-center gap-2">
//                 <Loader className="w-4 h-4 animate-spin" />
//                 Creating Account...
//               </span>
//             ) : (
//               "Sign Up"
//             )}
//           </Button>
//         </form>

//         <p className="text-center text-sm text-slate-600">
//           Already have an account?{" "}
//           <button
//             onClick={onSwitchToLogin}
//             className="text-green-600 font-semibold hover:underline cursor-pointer"
//             disabled={loading}
//           >
//             Sign in
//           </button>
//         </p>
//       </div>
//     </div>
//   );
// };

// export default SignupPage;
