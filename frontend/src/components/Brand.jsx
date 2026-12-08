import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
export default function Brand() { const {token}=useAuth(); return <Link className="brand" to={token?'/my-parcels':'/'} aria-label="SwiftParcel home"><span className="brand-icon"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="m4 9 12-6 12 6v14l-12 6-12-6zM4 9l12 7 12-7M16 16v13M10 6l12 7"/></svg></span><span>swift<span>parcel</span></span></Link> }
