import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import PageShell from './components/PageShell.jsx'
import LoginPage from './pages/LoginPage.jsx'
import BookParcelPage from './pages/BookParcelPage.jsx'
import MyParcelsPage from './pages/MyParcelsPage.jsx'
import './style.css'
const AgentPanel=lazy(()=>import('./pages/AgentPanel.jsx'))
function AppRoutes(){return <Routes><Route path="/" element={<LoginPage/>}/><Route path="/book" element={<ProtectedRoute><BookParcelPage/></ProtectedRoute>}/><Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage/></ProtectedRoute>}/><Route path="/agent" element={<ProtectedRoute role="agent"><Suspense fallback={<PageShell><main className="center-state"><i className="spinner"/>Loading agent tools...</main></PageShell>}><AgentPanel/></Suspense></ProtectedRoute>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes>}
export default function App(){return <BrowserRouter><AuthProvider><AppRoutes/></AuthProvider></BrowserRouter>}
