'use client'

import Link from 'next/link'
import { useDarkMode } from '@/hooks/useDarkMode'

export default function Navbar() {
  const { theme, toggleTheme, mounted } = useDarkMode()

  return (
    <nav>
      <h1>ColorFill</h1>
      <Link href="/playground">Playground</Link>
      {mounted && (
        <button
          onClick={toggleTheme}
          className="ml-auto"
          aria-label="Toggle dark mode"
          style={{
            background: 'transparent',
            fontSize: '1.5rem',
            padding: '0.25rem',
            margin: 0
          }}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      )}
    </nav>
  )
}
