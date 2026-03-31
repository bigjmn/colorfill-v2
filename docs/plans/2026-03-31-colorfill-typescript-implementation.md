# ColorFill TypeScript Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Recreate the ColorFill graph-filling puzzle game in TypeScript with dark mode support.

**Architecture:** React/Next.js app with client-side game logic, server-side Firebase data fetching, custom hooks for state management, and framer-motion for animations. Components separated from app routes following Next.js 16 conventions.

**Tech Stack:** Next.js 16, TypeScript, React 19, Tailwind CSS v4, framer-motion, Firebase Admin SDK

---

## Task 1: Install Dependencies

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`

**Step 1: Install framer-motion**

```bash
npm install framer-motion
```

Expected: Package added to dependencies

**Step 2: Verify installation**

```bash
npm list framer-motion
```

Expected: Shows framer-motion version installed

**Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add framer-motion for animations

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 2: Create TypeScript Type Definitions

**Files:**
- Create: `src/types/game.ts`

**Step 1: Create game type definitions**

Create `src/types/game.ts`:

```typescript
export interface Node {
  id: string
  corX: number
  corY: number
  color: string
}

export type Edge = string

export interface PuzzleData {
  initialnodes: Node[]
  initialedges: Edge[]
  colorlist: string[]
  par: number
  optimum: number
}

export interface ScoreResult {
  message: string
  giveRetry: boolean
}
```

**Step 2: Commit**

```bash
git add src/types/game.ts
git commit -m "feat: add TypeScript type definitions for game

Define Node, Edge, PuzzleData, and ScoreResult interfaces for
type safety throughout the application.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 3: Create Helper Utilities

**Files:**
- Create: `src/lib/helpers.ts`

**Step 1: Create helpers.ts with utility functions**

Create `src/lib/helpers.ts`:

```typescript
import { Node, Edge, ScoreResult } from '@/types/game'

// Get svg position based on coordinate
export const corToPos = (cor: number): number => 50 + cor * 100

// Create svg lines based on edges
export const getEdges = (nodelist: Node[], edgelist: Edge[]) => {
  const edges: JSX.Element[] = []
  edgelist.forEach((ed) => {
    const firstnode = nodelist.find((n) => n.id === ed[0])
    const secondnode = nodelist.find((n) => n.id === ed[1])

    if (!firstnode || !secondnode) return

    const x1 = corToPos(firstnode.corX)
    const y1 = corToPos(firstnode.corY)
    const x2 = corToPos(secondnode.corX)
    const y2 = corToPos(secondnode.corY)

    const newline = (
      <line
        key={ed}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        style={{ stroke: '#999', strokeWidth: 20 }}
      />
    )
    edges.push(newline)
  })
  return edges
}

export const makeHeadline = (finalscore: number, par: number): string => {
  const scoreDiff = finalscore - par
  if (scoreDiff < -3) return "I'm sorry, what?"
  if (scoreDiff === -3) return "Double Eagle!"
  if (scoreDiff === -2) return "Eagle!"
  if (scoreDiff === -1) return "Birdie!"
  if (scoreDiff === 0) return "Par!"
  if (scoreDiff === 1) return "Bogey!"
  if (scoreDiff === 2) return "Double Bogey!"
  if (scoreDiff === 3) return "Triple Bogey!"
  if (scoreDiff > 3) return "Oof."
  return "Huh..."
}

export const makeMessage = (
  finalscore: number,
  par: number,
  optimum: number
): ScoreResult => {
  if (finalscore < optimum) {
    return {
      message: "Better than I thought was possible! Or maybe there's a bug in the game.",
      giveRetry: false,
    }
  }
  if (finalscore === optimum) {
    return { message: "That's the optimal score!", giveRetry: false }
  }
  if (finalscore < par) {
    return {
      message: `Great job! This puzzle can actually be solved in ${optimum} moves.`,
      giveRetry: true,
    }
  }
  if (finalscore === par || finalscore === par + 1) {
    return {
      message: `Not bad! This puzzle can actually be solved in ${optimum} moves.`,
      giveRetry: true,
    }
  }
  return {
    message: `Not great... This puzzle can actually be solved in ${optimum} moves.`,
    giveRetry: true,
  }
}
```

**Step 2: Commit**

```bash
git add src/lib/helpers.ts
git commit -m "feat: add helper utilities for game logic

Add corToPos, getEdges, makeHeadline, and makeMessage functions
for SVG positioning, edge rendering, and score calculation.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 4: Create Dark Mode Hook

**Files:**
- Create: `src/hooks/useDarkMode.ts`

**Step 1: Create useDarkMode hook**

Create `src/hooks/useDarkMode.ts`:

```typescript
'use client'

import { useState, useEffect } from 'react'

type Theme = 'light' | 'dark'

export function useDarkMode() {
  const [theme, setTheme] = useState<Theme>('light')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)

    // Check localStorage first
    const savedTheme = localStorage.getItem('theme') as Theme | null

    if (savedTheme) {
      setTheme(savedTheme)
      document.documentElement.setAttribute('data-theme', savedTheme)
    } else {
      // Fall back to system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      const systemTheme: Theme = prefersDark ? 'dark' : 'light'
      setTheme(systemTheme)
      document.documentElement.setAttribute('data-theme', systemTheme)
    }
  }, [])

  const toggleTheme = () => {
    const newTheme: Theme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    localStorage.setItem('theme', newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
  }

  return { theme, toggleTheme, mounted }
}
```

**Step 2: Commit**

```bash
git add src/hooks/useDarkMode.ts
git commit -m "feat: add dark mode hook with localStorage persistence

Hook detects system preference, persists user choice to localStorage,
and manages theme state throughout the application.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 5: Update Global Styles with Dark Mode

**Files:**
- Modify: `src/app/globals.css`

**Step 1: Replace globals.css with dark mode variables**

Replace entire contents of `src/app/globals.css`:

```css
@import "tailwindcss";

/* CSS Variables for theming */
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f9fafb;
  --text-primary: #374151;
  --text-secondary: #6b7280;
  --primary-color: #7856ff;
  --border-color: #e5e7eb;
  --modal-backdrop: rgba(255, 255, 255, 0.8);
}

[data-theme="dark"] {
  --bg-primary: #111827;
  --bg-secondary: #1f2937;
  --text-primary: #f3f4f6;
  --text-secondary: #9ca3af;
  --primary-color: #9b7fff;
  --border-color: #374151;
  --modal-backdrop: rgba(17, 24, 39, 0.8);
}

/* Base styles */
body {
  background: var(--bg-primary);
  color: var(--text-secondary);
  margin: 2rem;
}

h1,
h2 {
  font-weight: bold;
  color: var(--primary-color);
  font-size: 1.125rem;
}

main {
  max-width: 80rem;
  margin: 3rem auto;
  padding: 0 2rem;
}

main > h2 {
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  font-size: 1rem;
}

p > a {
  color: var(--primary-color);
  text-decoration: underline;
}

/* Nav styles */
nav {
  padding-bottom: 1rem;
  border-bottom: 2px solid var(--border-color);
  display: flex;
  align-items: center;
  gap: 1.25rem;
  margin: 2.5rem auto;
  max-width: 80rem;
}

nav a,
nav span {
  color: var(--text-secondary);
}

nav a:hover {
  color: var(--text-primary);
}

main nav {
  border: 0;
}

/* Button styles */
button {
  padding: 0.5rem 0.75rem;
  border-radius: 0.125rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  cursor: pointer;
  border: none;
}

button:hover {
  opacity: 0.9;
}

.btn-primary {
  background-color: var(--primary-color);
  color: white;
  margin: 0 0.5rem;
}

.btn-secondary {
  background-color: #e5e7eb;
  color: #111827;
  margin: 0 0.5rem;
}

[data-theme="dark"] .btn-secondary {
  background-color: #374151;
  color: #f3f4f6;
}

.title {
  font-size: 1.25rem;
}

/* Card styles */
.card {
  background-color: var(--bg-primary);
  box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
  border-radius: 0.375rem;
  padding: 0.75rem 1rem;
  margin: 1rem 0;
  position: relative;
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.card h3 {
  font-weight: bold;
  color: var(--text-primary);
  font-size: 0.875rem;
  margin-bottom: 0;
}

.card p {
  margin: 1rem 0;
  font-size: 0.875rem;
  line-height: 1.5rem;
}
```

**Step 2: Commit**

```bash
git add src/app/globals.css
git commit -m "feat: update global styles with dark mode support

Add CSS variables for theming and dark mode support. Update all
component styles to use semantic color variables.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 6: Create Navbar Component

**Files:**
- Create: `src/components/Navbar.tsx`

**Step 1: Create Navbar component with dark mode toggle**

Create `src/components/Navbar.tsx`:

```typescript
'use client'

import { useDarkMode } from '@/hooks/useDarkMode'

export default function Navbar() {
  const { theme, toggleTheme, mounted } = useDarkMode()

  return (
    <nav>
      <h1>ColorFill</h1>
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
```

**Step 2: Commit**

```bash
git add src/components/Navbar.tsx
git commit -m "feat: add Navbar component with dark mode toggle

Navbar displays ColorFill title and a moon/sun toggle button for
switching between light and dark themes.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 7: Create IntroModal Component

**Files:**
- Create: `src/components/IntroModal.tsx`

**Step 1: Create IntroModal component**

Create `src/components/IntroModal.tsx`:

```typescript
'use client'

interface IntroModalProps {
  closeIntro: () => void
}

export default function IntroModal({ closeIntro }: IntroModalProps) {
  return (
    <div
      className="absolute left-0 top-0 z-[1055] h-full w-full overflow-y-auto overflow-x-hidden outline-none"
      style={{ backgroundColor: 'var(--modal-backdrop)' }}
    >
      <div className="card w-1/2 border mx-auto flex flex-col items-center text-center">
        <h2>ColorFill</h2>
        <p>
          Fill up the graph in as few moves as possible. Coloring a node resets
          neighboring nodes of the same color. You'll get it.
        </p>
        <button onClick={closeIntro} className="btn-primary">
          Got it
        </button>
      </div>
    </div>
  )
}
```

**Step 2: Commit**

```bash
git add src/components/IntroModal.tsx
git commit -m "feat: add IntroModal component

Modal displays game instructions on initial load with a dismiss button.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 8: Create CompletedModal Component

**Files:**
- Create: `src/components/CompletedModal.tsx`

**Step 1: Create CompletedModal component**

Create `src/components/CompletedModal.tsx`:

```typescript
'use client'

import { makeHeadline, makeMessage } from '@/lib/helpers'

interface CompletedModalProps {
  finalscore: number
  optimum: number
  par: number
  closemodal: () => void
  resetGame: () => void
}

export default function CompletedModal({
  finalscore,
  optimum,
  par,
  closemodal,
  resetGame,
}: CompletedModalProps) {
  const headline = makeHeadline(finalscore, par)
  const { message, giveRetry } = makeMessage(finalscore, par, optimum)

  const handleClose = () => {
    closemodal()
  }

  const handleRetry = () => {
    resetGame()
    closemodal()
  }

  return (
    <div
      className="absolute left-0 top-0 z-[1055] h-full w-full overflow-y-auto overflow-x-hidden outline-none"
      style={{ backgroundColor: 'var(--modal-backdrop)' }}
    >
      <div className="card w-1/2 border mx-auto flex flex-col items-center text-center">
        <h2>{headline}</h2>
        <p>{message}</p>
        <div className="flex justify-center">
          <button onClick={handleClose} className="btn-secondary">
            Close
          </button>
          {giveRetry && (
            <button onClick={handleRetry} className="btn-primary">
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
```

**Step 2: Commit**

```bash
git add src/components/CompletedModal.tsx
git commit -m "feat: add CompletedModal component

Modal displays score with golf-themed feedback and optional retry button
based on performance compared to par and optimum.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 9: Create ColorSpinner Component

**Files:**
- Create: `src/components/ColorSpinner.tsx`

**Step 1: Create ColorSpinner component with animation**

Create `src/components/ColorSpinner.tsx`:

```typescript
'use client'

import { motion } from 'framer-motion'

interface ColorSpinnerProps {
  colorlist: string[]
  spincount: number
}

export default function ColorSpinner({ colorlist, spincount }: ColorSpinnerProps) {
  return (
    <motion.svg
      animate={{ rotate: spincount * (360 / colorlist.length) }}
      style={{ width: '40%', height: '40%', maxWidth: 300 }}
      viewBox="0 0 200 200"
    >
      {colorlist.map((c, i) => {
        const centerX = 100 + 50 * Math.cos((3 * Math.PI) / 2 + (2 * Math.PI * i) / colorlist.length)
        const centerY = 100 - 50 * Math.sin((3 * Math.PI) / 2 + (2 * Math.PI * i) / colorlist.length)
        return (
          <g key={i}>
            <line
              x1={100}
              y1={100}
              x2={centerX}
              y2={centerY}
              style={{ stroke: 'gray', strokeWidth: 4 }}
            />
            <motion.circle
              animate={{ scale: spincount % colorlist.length === i ? 2 : 1 }}
              cx={centerX}
              cy={centerY}
              stroke="black"
              fill={c}
              r={10}
            />
          </g>
        )
      })}
    </motion.svg>
  )
}
```

**Step 2: Commit**

```bash
git add src/components/ColorSpinner.tsx
git commit -m "feat: add ColorSpinner component with animations

Animated color wheel that rotates to show current color. Uses
framer-motion for smooth rotation and pulsing current color.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 10: Create PuzzleGraph Component

**Files:**
- Create: `src/components/PuzzleGraph.tsx`

**Step 1: Create PuzzleGraph component**

Create `src/components/PuzzleGraph.tsx`:

```typescript
'use client'

import { motion } from 'framer-motion'
import { Node, Edge } from '@/types/game'
import { corToPos } from '@/lib/helpers'

interface PuzzleGraphProps {
  graphNodes: Node[]
  setGraphNodes: React.Dispatch<React.SetStateAction<Node[]>>
  initialEdges: Edge[]
  spinnerColor: string
  setSpinCount: React.Dispatch<React.SetStateAction<number>>
  allEdges: JSX.Element[]
  gameOver: boolean
}

export default function PuzzleGraph({
  graphNodes,
  setGraphNodes,
  initialEdges,
  spinnerColor,
  setSpinCount,
  allEdges,
  gameOver,
}: PuzzleGraphProps) {
  const handleClick = (nodeId: string) => {
    if (gameOver) return

    setGraphNodes((oldNodes) =>
      oldNodes.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            color: spinnerColor,
          }
        }
        if (
          initialEdges.includes([node.id, nodeId].sort().join('')) &&
          node.color === spinnerColor
        ) {
          return {
            ...node,
            color: 'white',
          }
        }
        return node
      })
    )

    setSpinCount((x) => x + 1)
  }

  return (
    <svg
      style={{ width: '80%', height: '80%', maxWidth: 500 }}
      viewBox="0 0 300 300"
    >
      {allEdges}
      {graphNodes.map((gn) => (
        <GraphNode
          key={gn.id}
          corX={gn.corX}
          corY={gn.corY}
          color={gn.color}
          id={gn.id}
          handleClick={handleClick}
        />
      ))}
    </svg>
  )
}

interface GraphNodeProps {
  corX: number
  corY: number
  color: string
  id: string
  handleClick: (id: string) => void
}

function GraphNode({ corX, corY, color, id, handleClick }: GraphNodeProps) {
  const nodeClick = () => {
    // Only allow change to empty node
    if (color === 'white') {
      handleClick(id)
    }
  }

  return (
    <motion.circle
      cx={corToPos(corX)}
      cy={corToPos(corY)}
      style={{ stroke: 'black', strokeWidth: 3, cursor: color === 'white' ? 'pointer' : 'default' }}
      fill={color}
      r={20}
      id={id}
      onClick={nodeClick}
    />
  )
}
```

**Step 2: Commit**

```bash
git add src/components/PuzzleGraph.tsx
git commit -m "feat: add PuzzleGraph component

SVG-based graph rendering with clickable nodes. Handles game logic
for coloring nodes and clearing adjacent nodes of same color.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 11: Create Game Component

**Files:**
- Create: `src/components/Game.tsx`

**Step 1: Create Game component**

Create `src/components/Game.tsx`:

```typescript
'use client'

import { useState, useEffect } from 'react'
import ColorSpinner from './ColorSpinner'
import PuzzleGraph from './PuzzleGraph'
import CompletedModal from './CompletedModal'
import IntroModal from './IntroModal'
import { getEdges } from '@/lib/helpers'
import { Node, Edge } from '@/types/game'

interface GameProps {
  initialNodes: Node[]
  initialEdges: Edge[]
  optimum: number
  par: number
  colorlist: string[]
}

export default function Game({
  initialNodes,
  initialEdges,
  optimum,
  par,
  colorlist,
}: GameProps) {
  const [spinCount, setSpinCount] = useState(0)
  const [graphNodes, setGraphNodes] = useState(initialNodes)
  const allEdges = getEdges(initialNodes, initialEdges)

  const [gameOver, setGameOver] = useState(false)
  const [showScore, setShowScore] = useState(false)
  const [showIntro, setShowIntro] = useState(true)

  const closeIntro = () => {
    setShowIntro(false)
  }

  useEffect(() => {
    const k = graphNodes.find((x) => x.color === 'white')
    if (!k) {
      setGameOver(true)
      setShowScore(true)
    }
  }, [graphNodes])

  const resetGame = () => {
    setGraphNodes(initialNodes)
    setGameOver(false)
    setSpinCount(0)
  }

  const closemodal = () => {
    setShowScore(false)
  }

  return (
    <div
      className="relative flex flex-col items-center"
      style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh' }}
    >
      <h1>Puzzle 1</h1>
      <h3>
        <i>par {par}</i>
      </h3>
      {showIntro && <IntroModal closeIntro={closeIntro} />}
      {showScore && (
        <CompletedModal
          finalscore={spinCount}
          par={par}
          optimum={optimum}
          resetGame={resetGame}
          closemodal={closemodal}
        />
      )}
      <div className="flex flex-col w-1/4 min-w-fit items-center">
        <ColorSpinner colorlist={colorlist} spincount={spinCount} />
        <PuzzleGraph
          gameOver={gameOver}
          allEdges={allEdges}
          graphNodes={graphNodes}
          setGraphNodes={setGraphNodes}
          initialEdges={initialEdges}
          spinnerColor={colorlist[spinCount % colorlist.length]}
          setSpinCount={setSpinCount}
        />
        <p>Moves made: {spinCount}</p>
        <button className="btn-primary mt-2" onClick={resetGame}>
          reset
        </button>
      </div>
    </div>
  )
}
```

**Step 2: Commit**

```bash
git add src/components/Game.tsx
git commit -m "feat: add Game component

Main game controller that orchestrates all components and manages
game state including moves, game over detection, and modals.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 12: Update Root Layout

**Files:**
- Modify: `src/app/layout.tsx`

**Step 1: Update layout with Navbar and font**

Replace contents of `src/app/layout.tsx`:

```typescript
import type { Metadata } from 'next'
import { Rubik } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'

const rubik = Rubik({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ColorFill',
  description: 'A mildly interesting graphing game',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={rubik.className}>
        <Navbar />
        {children}
      </body>
    </html>
  )
}
```

**Step 2: Commit**

```bash
git add src/app/layout.tsx
git commit -m "feat: update root layout with Navbar and Rubik font

Add Navbar to layout and configure Rubik font for consistent
typography throughout the application.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 13: Create Main Page with Firebase Integration

**Files:**
- Modify: `src/app/page.tsx`

**Step 1: Create async server component that fetches puzzle data**

Replace contents of `src/app/page.tsx`:

```typescript
import { adminFirestore } from '@/lib/firebase-admin-config'
import Game from '@/components/Game'
import { PuzzleData } from '@/types/game'

async function getGame(): Promise<PuzzleData> {
  const gameDoc = await adminFirestore.collection('puzzles').doc('112423').get()
  const data = gameDoc.data()

  if (!data) {
    throw new Error('Puzzle data not found')
  }

  return {
    initialnodes: data.initialnodes,
    initialedges: data.initialedges,
    colorlist: data.colorlist,
    par: data.par,
    optimum: data.optimum,
  }
}

export default async function Home() {
  const { initialnodes, initialedges, colorlist, par, optimum } = await getGame()

  return (
    <Game
      initialNodes={initialnodes}
      initialEdges={initialedges}
      colorlist={colorlist}
      par={par}
      optimum={optimum}
    />
  )
}
```

**Step 2: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: add main page with Firebase puzzle fetching

Server component fetches puzzle data from Firestore and passes
to Game client component.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 14: Verify Build and Test

**Files:**
- N/A (verification step)

**Step 1: Run production build**

```bash
npm run build
```

Expected: Build completes successfully with no TypeScript errors

**Step 2: Start development server**

```bash
npm run dev
```

Expected: Server starts on http://localhost:3000

**Step 3: Manual testing checklist**

Open http://localhost:3000 and verify:
- [ ] Intro modal appears on load
- [ ] Dark mode toggle works in navbar
- [ ] Color spinner rotates when clicking nodes
- [ ] Clicking white nodes colors them
- [ ] Adjacent nodes of same color get cleared
- [ ] Completion modal appears when all nodes filled
- [ ] Score feedback is correct (Par, Birdie, etc.)
- [ ] Reset button works
- [ ] Retry button appears when appropriate
- [ ] Mobile responsive (test on narrow viewport)

**Step 4: Stop dev server**

Press Ctrl+C to stop the dev server

---

## Task 15: Final Commit and Cleanup

**Files:**
- N/A (final steps)

**Step 1: Verify all changes are committed**

```bash
git status
```

Expected: "nothing to commit, working tree clean"

**Step 2: Review commit history**

```bash
git log --oneline
```

Expected: Clean series of feature commits

**Step 3: Implementation complete**

The ColorFill game has been successfully recreated in TypeScript with:
- ✅ All original game mechanics preserved
- ✅ TypeScript type safety throughout
- ✅ Dark mode with system preference detection
- ✅ framer-motion animations
- ✅ Firebase integration for puzzle data
- ✅ Mobile-responsive design
- ✅ Proper Next.js 16 architecture (app in src/app, components in src/components)

Ready for @superpowers:finishing-a-development-branch to merge or create PR.
