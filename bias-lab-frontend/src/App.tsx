
import { Outlet, Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { clsx } from 'clsx'

function DarkToggle() {
  const [dark, setDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])
  return (
    <button onClick={() => setDark(d => !d)} className="badge">
      {dark ? '🌙' : '☀️'} <span className="hidden sm:inline">{dark ? 'Dark' : 'Light'}</span>
    </button>
  )
}

export default function App() {
  const { pathname } = useLocation()
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 backdrop-blur-xl">
        <div className="container-narrow py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-soft"></div>
            <span className="font-semibold tracking-tight">The Bias Lab</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link to="/" className={clsx('badge', pathname === '/' && 'ring-2 ring-brand-500/50')}>Discover</Link>
            <a href="https://airtable.com" target="_blank" className="badge">Submit</a>
            <DarkToggle />
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="container-narrow py-10 text-sm opacity-80">
        <div className="flex items-center justify-between">
          <p>© {new Date().getFullYear()} The Bias Lab — Building media literacy.</p>
          <p>
            <a className="link" href="https://vercel.com/new" target="_blank">Deploy</a>
          </p>
        </div>
      </footer>
    </div>
  )
}
