'use client';

import React, { createContext, useContext, useState } from 'react';

interface AdminPasscodeContextValue {
  passcode: string | null;
  setPasscode: (code: string | null) => void;
  signOut: () => void;
}

const AdminPasscodeContext = createContext<AdminPasscodeContextValue>({
  passcode: null,
  setPasscode: () => {},
  signOut: () => {},
});

/**
 * Stores admin passcode strictly in React memory for the active tab session
 * (never persisted in localStorage or sessionStorage).
 */
export function AdminPasscodeProvider({ children }: { children: React.ReactNode }) {
  const [passcode, setPasscodeState] = useState<string | null>(null);

  const setPasscode = (code: string | null) => {
    setPasscodeState(code);
  };

  const signOut = () => {
    setPasscodeState(null);
  };

  return (
    <AdminPasscodeContext.Provider value={{ passcode, setPasscode, signOut }}>
      {children}
    </AdminPasscodeContext.Provider>
  );
}

export function useAdminPasscode() {
  return useContext(AdminPasscodeContext);
}
