import { NavLink, Route, Routes, Link } from 'react-router-dom'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Gallery from './pages/Gallery'
import Editor from './pages/Editor'
import Export from './pages/Export'
export default function App() {
  return (<>
    <header className="topbar"><Link to="/" className="brand">Folio</Link>
      <nav><NavLink to="/" end>Home</NavLink><NavLink to="/templates">Templates</NavLink><NavLink to="/dashboard">My CVs</NavLink></nav></header>
    <main><Routes><Route path="/" element={<Landing />} /><Route path="/dashboard" element={<Dashboard />} /><Route path="/templates" element={<Gallery />} /><Route path="/editor/:id" element={<Editor />} /><Route path="/export/:id" element={<Export />} />
      <Route path="*" element={<div className="wrap"><h1>Page not found</h1><Link className="btn" to="/">Back to home</Link></div>} /></Routes></main>
  </>)
}