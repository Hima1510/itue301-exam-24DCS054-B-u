import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Brand from './Brand.jsx'
export default function NavBar() { const a=useAuth(),go=useNavigate(); return <header className="topbar"><Brand/><nav><Link to="/my-parcels">My parcels</Link><Link to="/book">Book a parcel</Link>{a.role==='agent'&&<Link to="/agent">Agent panel</Link>}</nav><div className="top-user">{a.token?<><span className="avatar">{(a.customer?.name||'S')[0].toUpperCase()}</span><button className="link-button" onClick={()=>{a.logout();go('/')}}>Sign out</button></>:<Link className="small-button" to="/">Sign in <span>&#8599;</span></Link>}</div></header> }
