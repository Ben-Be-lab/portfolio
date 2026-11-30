import { useState } from 'react'
import { NavLink } from 'react-router-dom'

const links = [
  { label: 'About', to: '/about' },
  { label: 'Skills', to: '/skills' },
  { label: 'Projects', to: '/portfolio' },
]

const Navbar = () => {
  const [open, setOpen] = useState(false)

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${isActive ? 'text-black' : 'text-black hover:text-black'}`

  return (
    <nav className="sticky top-0 z-50 border-b border-black/10/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
        <NavLink to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <img src="/Logo.png" alt="Ben Bosco logo" className="h-10 w-10 rounded-md object-cover" />
          <span className="text-base font-bold tracking-tight text-black">Ben Bosco</span>
        </NavLink>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>{link.label}</NavLink>
          ))}
          <NavLink to="/contact" className="rounded-md bg-white px-5 py-3 text-sm font-bold text-black transition hover:bg-orange-600">
            Let&apos;s talk
          </NavLink>
        </div>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-md border border-black/10 text-black md:hidden"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="text-sm font-bold tracking-widest">{open ? 'CLOSE' : 'MENU'}</span>
        </button>
      </div>

      {open && (
        <div className="border-t border-black/10 bg-white px-5 py-5 md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-4">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClass} onClick={() => setOpen(false)}>{link.label}</NavLink>
            ))}
            <NavLink to="/contact" className="mt-2 rounded-xl bg-white px-5 py-3 text-center text-sm font-bold text-black" onClick={() => setOpen(false)}>
              Let&apos;s talk
            </NavLink>
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar