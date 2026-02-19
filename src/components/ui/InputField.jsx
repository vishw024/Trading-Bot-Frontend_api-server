import React from 'react';

const InputField = ({ label, type = "text", placeholder }) => (
  <div className="mb-4">
    <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>
    <input 
      type={type} 
      placeholder={placeholder}
      className="w-full bg-slate-50 outline-none border border-slate-200 text-slate-900 text-sm rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-gray-400 block p-2 transition-colors"
    />
  </div>
);

export default InputField;