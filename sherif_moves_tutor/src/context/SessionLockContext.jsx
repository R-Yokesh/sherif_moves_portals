import React, { createContext, useContext, useState } from "react";

const SessionLockContext = createContext();

export const SessionLockProvider = ({ children }) => {
  const [sessionLocked, setSessionLocked] = useState(false);

  return (
    <SessionLockContext.Provider
      value={{ sessionLocked, setSessionLocked }}
    >
      {children}
    </SessionLockContext.Provider>
  );
};

export const useSessionLock = () => useContext(SessionLockContext);