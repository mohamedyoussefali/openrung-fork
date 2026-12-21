import React from 'react';

/**
 * The signed-in session, handed down from the gate to the app.
 *
 * The gate owns the password screen; screens below it need to know who is signed in and whether
 * that account is an administrator, so Settings can show the dashboard entry point. `isAdmin`
 * comes from the server (app_login returns it, and app_admin_ping confirms it), never from
 * anything the client decides on its own.
 */

export interface ForkSessionInfo {
  id: string;
  name: string;
  isAdmin: boolean;
}

const ForkSessionContext = React.createContext<ForkSessionInfo | null>(null);

export function ForkSessionProvider({
  value,
  children,
}: {
  value: ForkSessionInfo | null;
  children: React.ReactNode;
}): React.JSX.Element {
  return <ForkSessionContext.Provider value={value}>{children}</ForkSessionContext.Provider>;
}

export function useForkSession(): ForkSessionInfo | null {
  return React.useContext(ForkSessionContext);
}
