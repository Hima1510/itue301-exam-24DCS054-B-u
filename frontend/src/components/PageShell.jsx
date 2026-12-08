import NavBar from './NavBar.jsx'
export default function PageShell({children}) { return <div className="shell"><NavBar/>{children}<footer><span>&#169; 2026 SwiftParcel Logistics</span><span>Moving with care, every mile.</span></footer></div> }
