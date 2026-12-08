import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
export default function ProtectedRoute({ children, role }) { const {token,role:userRole}=useAuth(),location=useLocation(); if(!token)return <Navigate to="/" state={{from:location}} replace/>; if(role&&userRole!==role)return <Navigate to="/my-parcels" replace/>; return children }
