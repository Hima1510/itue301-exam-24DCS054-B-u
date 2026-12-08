import { Link } from 'react-router-dom'

export default function AgentPanel() {
  return <div className="shell"><header className="topbar"><Link className="brand" to="/my-parcels"><span className="brand-icon"><svg viewBox="0 0 32 32"><path d="m4 9 12-6 12 6v14l-12 6-12-6zM4 9l12 7 12-7M16 16v13M10 6l12 7"/></svg></span><span>swift<span>parcel</span></span></Link><nav><Link to="/my-parcels">My parcels</Link><Link to="/book">Book a parcel</Link></nav></header><main className="content"><div className="heading"><div><div className="kicker"><i/> OPERATIONS</div><h1>Agent panel</h1><p>For the people who keep every parcel moving.</p></div></div><div className="empty"><div>✳</div><h3>Agent tools are ready for the next step.</h3><p>Parcel status updates will appear here.</p></div></main></div>
}
