'use client'

import { useState } from 'react'
import Link from 'next/link'

const links = [
  { href: '/', label: 'Home' },
  { href: '/#products', label: 'Shop' },
  { href: '/account', label: 'My Account' },
  { href: '/concerns', label: 'Report Issue' },
]

export function MobileMenu() {
  const [open, setOpen] = useState(false)

  return (
    <div className="sm:hidden relative">
      <button
        onClick={() => setOpen(o => !o)}
        aria-label="Menu"
        className="w-9 h-9 flex items-center justify-center rounded-xl transition-colors"
        style={{ background: open ? 'rgba(124,58,237,0.1)' : 'transparent', color: 'var(--text-secondary)' }}
      >
        {open ? (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          {/* Dropdown */}
          <div
            className="absolute right-0 top-11 z-50 w-52 rounded-2xl shadow-xl py-2 overflow-hidden"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card-hover)' }}
          >
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center px-4 py-3 text-sm font-medium transition-colors"
                style={{ color: label === 'Report Issue' ? '#f97316' : 'var(--text-secondary)' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-input)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                {label === 'Report Issue' && (
                  <svg className="w-4 h-4 mr-2.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                )}
                {label}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
