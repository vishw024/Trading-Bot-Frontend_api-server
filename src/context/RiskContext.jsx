import { createContext, useContext, useState } from "react";

const RiskContext = createContext();

export const RiskProvider = ({ children }) => {
  const [riskLevel, setRiskLevel] = useState("moderate");

  return (
    <RiskContext.Provider value={{ riskLevel, setRiskLevel }}>
      {children}
    </RiskContext.Provider>
  );
};

export const useRisk = () => useContext(RiskContext);
