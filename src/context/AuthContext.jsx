// import React, { createContext, useContext, useState, useEffect } from "react";

// const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [token, setToken] = useState(null);
//   const [loading, setLoading] = useState(true); // app-level auth loading
//   const [authError, setAuthError] = useState(null);

//    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
// //    const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

//   // Load user/token from localStorage on app start
//   useEffect(() => {
//     try {
//       const storedUser = JSON.parse(localStorage.getItem("user"));
//       const storedToken = localStorage.getItem("authToken");

//       if (storedUser && storedToken) {
//         setUser(storedUser);
//         setToken(storedToken);
//       }
//     } catch (err) {
//       console.error("Failed to load auth from localStorage", err);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   // Login function
//   const login = async (emailOrUsername, password) => {
//     setAuthError(null);
//     try {
//       const res = await fetch(`${API_URL}/auth/login`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email_or_username: emailOrUsername, password }),
//       });

//       const data = await res.json();
//       if (!res.ok) throw new Error(data.detail || "Invalid credentials");

//       const loggedUser = {
//         user_id: data.user_id,
//         session_id: data.session_id,
//         email: emailOrUsername
//       };

//       setUser(loggedUser);
//       setToken(data.access_token);

//       // Store in localStorage (for demo; in production, use httpOnly cookies)
//       localStorage.setItem("user", JSON.stringify(loggedUser));
//       localStorage.setItem("authToken", data.access_token);

//       return { success: true };
//     } catch (err) {
//       setAuthError(err.message);
//       return { success: false, message: err.message };
//     }
//   };

//   // Signup function
//   const signup = async (username, email, password) => {
//     setAuthError(null);
//     try {
//       const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/signup`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ username, email, password }),
//       });

//       const data = await res.json();
//       if (!res.ok) throw new Error(data.detail || data.message || "Signup failed");

//       // Optional: auto-login after signup
//       return await login(email, password);
//     } catch (err) {
//       setAuthError(err.message);
//       return { success: false, message: err.message };
//     }
//   };

//   // Logout function
//   const logout = () => {
//     setUser(null);
//     setToken(null);
//     localStorage.removeItem("user");
//     localStorage.removeItem("authToken");
//   };

//   return (
//     <AuthContext.Provider value={{ user, token, login, signup, logout, loading, authError }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// // Custom hook
// export const useAuth = () => useContext(AuthContext);
