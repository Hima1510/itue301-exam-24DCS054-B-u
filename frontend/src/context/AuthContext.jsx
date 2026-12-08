import { createContext, useContext, useState } from 'react'
const AuthContext = createContext(null)
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => { try { return JSON.parse(localStorage.getItem('swiftparcel-session')) || { customer: null, token: null, role: null } } catch { return { customer: null, token: null, role: null } } })
  function login(data) { const customer=data.customer||data.user||null; const next={customer,token:data.token,role:data.role||customer?.role||null}; setSession(next); localStorage.setItem('swiftparcel-session',JSON.stringify(next)) }
  function logout() { setSession({customer:null,token:null,role:null}); localStorage.removeItem('swiftparcel-session') }
  return <AuthContext.Provider value={{...session,login,logout}}>{children}</AuthContext.Provider>
}
export function useAuth() { const value=useContext(AuthContext); if(!value) throw new Error('useAuth must be used inside AuthProvider'); return value }
