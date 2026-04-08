# Playground Page Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a `/playground` page where users can visually create graph + color spinner configurations and play them inline.

**Architecture:** Three client components — `GraphBuilder` (SVG canvas + JSON fine-tune), `SpinnerConfig` (color list with picker + framer-motion drag reorder), and the `Playground` page itself which manages shared state and toggles between editor and preview (`Game` component). No new dependencies needed; framer-motion is already installed.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion 12, existing CSS variables from `globals.css`

---

### Task 1: Add optional `title` prop to `Game`

**Files:**
- Modify: `src/components/Game.tsx`

**Step 1: Add `title?: string` to `GameProps` and replace hardcoded `"Puzzle 1"`**

In `src/components/Game.tsx`:
- Add `title?: string` to the `GameProps` interface
- Change `<h1>Puzzle 1</h1>` to `<h1>{title ?? 'Puzzle 1'}</h1>`

**Step 2: Commit**

```bash
git add src/components/Game.tsx
git commit -m "feat: add optional title prop to Game component"
```

---

### Task 2: Add Playground nav link

**Files:**
- Modify: `src/components/Navbar.tsx`

**Step 1: Add a link to `/playground`**

Import `Link` from `'next/link'` and add `<Link href="/playground">Playground</Link>` inside the `<nav>`, after the `<h1>`.

**Step 2: Commit**

```bash
git add src/components/Navbar.tsx
git commit -m "feat: add playground link to navbar"
```

---

### Task 3: Create `GraphBuilder` component

**Files:**
- Create: `src/components/playground/GraphBuilder.tsx`

**Overview:**
- 3×3 grid SVG canvas. Grid intersections at corX/corY 0, 1, 2 (using existing `corToPos` helper → positions 50, 150, 250 in a 300×300 viewBox).
- Interaction state: `selectedNodeId: string | null`
- Click empty slot → add node (auto-ID `a`–`z`)
- Click placed node (none selected) → select it
- Click placed node (one already selected, different) → add edge if not duplicate; deselect
- Click placed node (same as selected) → deselect
- Right-click node → remove node + all its edges
- Right-click edge (wide invisible hit area) → remove that edge
- JSON textarea below canvas: live two-way sync with nodes/edges state

**Props interface:**

```tsx
interface GraphBuilderProps {
  nodes: Node[]
  edges: Edge[]
  onChange: (nodes: Node[], edges: Edge[]) => void
}
```

**Full implementation:**

```tsx
'use client'

import { useState, useCallback } from 'react'
import { Node, Edge } from '@/types/game'
import { corToPos, getEdges } from '@/lib/helpers'

interface GraphBuilderProps {
  nodes: Node[]
  edges: Edge[]
  onChange: (nodes: Node[], edges: Edge[]) => void
}

const GRID_SIZE = 3
const NODE_IDS = 'abcdefghijklmnopqrstuvwxyz'.split('')

function nextId(nodes: Node[]): string {
  const used = new Set(nodes.map((n) => n.id))
  return NODE_IDS.find((id) => !used.has(id)) ?? 'z'
}

function makeEdgeKey(a: string, b: string): Edge {
  return [a, b].sort().join('') as Edge
}

export default function GraphBuilder({ nodes, edges, onChange }: GraphBuilderProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [jsonText, setJsonText] = useState('')
  const [jsonError, setJsonError] = useState(false)

  // Sync json text when nodes/edges change from canvas
  const syncedJson = JSON.stringify({ nodes, edges }, null, 2)

  const handleSlotClick = useCallback(
    (corX: number, corY: number) => {
      const existing = nodes.find((n) => n.corX === corX && n.corY === corY)

      if (!existing) {
        // Add new node
        const newNode: Node = { id: nextId(nodes), corX, corY, color: 'white' }
        setSelectedId(null)
        onChange([...nodes, newNode], edges)
        return
      }

      if (selectedId === null) {
        setSelectedId(existing.id)
        return
      }

      if (selectedId === existing.id) {
        setSelectedId(null)
        return
      }

      // Create edge between selectedId and existing.id
      const key = makeEdgeKey(selectedId, existing.id)
      if (!edges.includes(key)) {
        onChange(nodes, [...edges, key])
      }
      setSelectedId(null)
    },
    [nodes, edges, onChange, selectedId]
  )

  const handleNodeRightClick = useCallback(
    (e: React.MouseEvent, nodeId: string) => {
      e.preventDefault()
      const newNodes = nodes.filter((n) => n.id !== nodeId)
      const newEdges = edges.filter((ed) => !ed.includes(nodeId))
      setSelectedId(null)
      onChange(newNodes, newEdges)
    },
    [nodes, edges, onChange]
  )

  const handleEdgeRightClick = useCallback(
    (e: React.MouseEvent, edge: Edge) => {
      e.preventDefault()
      onChange(nodes, edges.filter((ed) => ed !== edge))
    },
    [nodes, edges, onChange]
  )

  const handleJsonChange = (text: string) => {
    setJsonText(text)
    try {
      const parsed = JSON.parse(text)
      if (Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
        setJsonError(false)
        onChange(parsed.nodes, parsed.edges)
      } else {
        setJsonError(true)
      }
    } catch {
      setJsonError(true)
    }
  }

  const allEdgeSvg = getEdges(nodes, edges)

  const slots = Array.from({ length: GRID_SIZE }, (_, y) =>
    Array.from({ length: GRID_SIZE }, (_, x) => ({ x, y }))
  ).flat()

  return (
    <div className="flex flex-col items-center gap-3">
      <svg
        viewBox="0 0 300 300"
        style={{ width: '100%', maxWidth: 320, border: '1px solid var(--border-color)', borderRadius: 6, background: 'var(--bg-secondary)' }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Grid dots */}
        {slots.map(({ x, y }) => (
          <circle
            key={`dot-${x}-${y}`}
            cx={corToPos(x)}
            cy={corToPos(y)}
            r={4}
            fill="var(--border-color)"
            style={{ cursor: 'pointer' }}
            onClick={() => handleSlotClick(x, y)}
          />
        ))}

        {/* Edges — wide invisible hit area for right-click */}
        {edges.map((edge) => {
          const a = nodes.find((n) => n.id === edge[0])
          const b = nodes.find((n) => n.id === edge[1])
          if (!a || !b) return null
          return (
            <g key={edge} onContextMenu={(e) => handleEdgeRightClick(e, edge)}>
              <line
                x1={corToPos(a.corX)} y1={corToPos(a.corY)}
                x2={corToPos(b.corX)} y2={corToPos(b.corY)}
                stroke="#999" strokeWidth={20}
              />
              <line
                x1={corToPos(a.corX)} y1={corToPos(a.corY)}
                x2={corToPos(b.corX)} y2={corToPos(b.corY)}
                stroke="transparent" strokeWidth={30}
                style={{ cursor: 'context-menu' }}
              />
            </g>
          )
        })}

        {/* Nodes */}
        {nodes.map((node) => (
          <g key={node.id} onClick={() => handleSlotClick(node.corX, node.corY)} onContextMenu={(e) => handleNodeRightClick(e, node.id)}>
            <circle
              cx={corToPos(node.corX)}
              cy={corToPos(node.corY)}
              r={20}
              fill={node.color}
              stroke={selectedId === node.id ? 'var(--primary-color)' : 'black'}
              strokeWidth={selectedId === node.id ? 4 : 3}
              style={{ cursor: 'pointer' }}
            />
            <text
              x={corToPos(node.corX)}
              y={corToPos(node.corY)}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={12}
              fill="black"
              style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
              {node.id}
            </text>
          </g>
        ))}
      </svg>

      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
        Click slot to add node · Click two nodes to connect · Right-click to remove
      </p>

      <div style={{ width: '100%' }}>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Fine-tune (JSON)</p>
        <textarea
          style={{
            width: '100%',
            height: 140,
            fontFamily: 'monospace',
            fontSize: '0.75rem',
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            border: `1px solid ${jsonError ? 'red' : 'var(--border-color)'}`,
            borderRadius: 4,
            padding: '0.5rem',
            resize: 'vertical',
          }}
          value={jsonText !== '' ? jsonText : syncedJson}
          onChange={(e) => handleJsonChange(e.target.value)}
          onFocus={() => setJsonText(syncedJson)}
          onBlur={() => setJsonText('')}
          spellCheck={false}
        />
      </div>
    </div>
  )
}
```

**Step 2: Commit**

```bash
git add src/components/playground/GraphBuilder.tsx
git commit -m "feat: add GraphBuilder component for playground"
```

---

### Task 4: Create `SpinnerConfig` component

**Files:**
- Create: `src/components/playground/SpinnerConfig.tsx`

**Overview:**
- List of colors, each row: drag handle (framer-motion `Reorder.Item`) + color picker + hex text + remove button
- "Add Color" button appends a new entry
- Remove disabled when ≤ 2 colors
- Live `ColorSpinner` preview above the list

**Props interface:**

```tsx
interface SpinnerConfigProps {
  colors: string[]
  onChange: (colors: string[]) => void
}
```

**Full implementation:**

```tsx
'use client'

import { Reorder } from 'framer-motion'
import ColorSpinner from '@/components/ColorSpinner'

interface SpinnerConfigProps {
  colors: string[]
  onChange: (colors: string[]) => void
}

const DEFAULT_NEW_COLOR = '#888888'

export default function SpinnerConfig({ colors, onChange }: SpinnerConfigProps) {
  const updateColor = (index: number, value: string) => {
    const next = [...colors]
    next[index] = value
    onChange(next)
  }

  const removeColor = (index: number) => {
    onChange(colors.filter((_, i) => i !== index))
  }

  const addColor = () => {
    onChange([...colors, DEFAULT_NEW_COLOR])
  }

  return (
    <div className="flex flex-col gap-3">
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <ColorSpinner colorlist={colors} spincount={0} />
      </div>

      <Reorder.Group
        axis="y"
        values={colors}
        onReorder={onChange}
        style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 6 }}
      >
        {colors.map((color, i) => (
          <Reorder.Item
            key={color + i}
            value={color}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 4,
              padding: '0.4rem 0.6rem',
              cursor: 'grab',
            }}
          >
            <span style={{ color: 'var(--text-secondary)', fontSize: '1rem', cursor: 'grab' }}>⠿</span>
            <input
              type="color"
              value={color}
              onChange={(e) => updateColor(i, e.target.value)}
              style={{ width: 32, height: 32, border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
            />
            <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-primary)', flex: 1 }}>
              {color}
            </span>
            <button
              className="btn-secondary"
              onClick={() => removeColor(i)}
              disabled={colors.length <= 2}
              style={{ padding: '0.2rem 0.5rem', margin: 0, fontSize: '0.8rem', opacity: colors.length <= 2 ? 0.4 : 1 }}
            >
              ×
            </button>
          </Reorder.Item>
        ))}
      </Reorder.Group>

      <button className="btn-secondary" onClick={addColor} style={{ alignSelf: 'flex-start' }}>
        + Add Color
      </button>
    </div>
  )
}
```

**Step 2: Commit**

```bash
git add src/components/playground/SpinnerConfig.tsx
git commit -m "feat: add SpinnerConfig component for playground"
```

---

### Task 5: Create the Playground page

**Files:**
- Create: `src/app/playground/page.tsx`

**Overview:**
- Client component; manages all state: `nodes`, `edges`, `colors`, `par`, `optimum`, `isPreviewing`
- Editor layout: two cards side-by-side (`GraphBuilder` left, `SpinnerConfig` right), settings bar below
- Preview layout: `Game` component with `title="Playground Preview"` + "← Back to Editor" button
- Transition: `isPreviewing` state swap (no animation needed — simple conditional render)
- Default initial state: empty graph, colors `['red', 'blue', 'green']`, par=5, optimum=3

**Full implementation:**

```tsx
'use client'

import { useState } from 'react'
import Game from '@/components/Game'
import GraphBuilder from '@/components/playground/GraphBuilder'
import SpinnerConfig from '@/components/playground/SpinnerConfig'
import { Node, Edge } from '@/types/game'

const DEFAULT_COLORS = ['#ef4444', '#3b82f6', '#22c55e']
const DEFAULT_PAR = 5
const DEFAULT_OPTIMUM = 3

export default function PlaygroundPage() {
  const [nodes, setNodes] = useState<Node[]>([])
  const [edges, setEdges] = useState<Edge[]>([])
  const [colors, setColors] = useState<string[]>(DEFAULT_COLORS)
  const [par, setPar] = useState(DEFAULT_PAR)
  const [optimum, setOptimum] = useState(DEFAULT_OPTIMUM)
  const [isPreviewing, setIsPreviewing] = useState(false)

  const handleGraphChange = (newNodes: Node[], newEdges: Edge[]) => {
    setNodes(newNodes)
    setEdges(newEdges)
  }

  if (isPreviewing) {
    return (
      <main>
        <button
          className="btn-secondary"
          onClick={() => setIsPreviewing(false)}
          style={{ marginBottom: '1rem' }}
        >
          ← Back to Editor
        </button>
        <Game
          title="Playground Preview"
          initialNodes={nodes}
          initialEdges={edges}
          colorlist={colors}
          par={par}
          optimum={optimum}
        />
      </main>
    )
  }

  return (
    <main>
      <h1>Playground</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
        <div className="card">
          <h3>Graph</h3>
          <GraphBuilder nodes={nodes} edges={edges} onChange={handleGraphChange} />
        </div>

        <div className="card">
          <h3>Color Spinner</h3>
          <SpinnerConfig colors={colors} onChange={setColors} />
        </div>
      </div>

      <div
        className="card"
        style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', marginTop: '1rem' }}
      >
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
          Par
          <input
            type="number"
            min={1}
            value={par}
            onChange={(e) => setPar(Number(e.target.value))}
            style={{
              width: 60,
              padding: '0.25rem 0.5rem',
              border: '1px solid var(--border-color)',
              borderRadius: 4,
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: '0.875rem',
            }}
          />
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
          Optimum
          <input
            type="number"
            min={1}
            value={optimum}
            onChange={(e) => setOptimum(Number(e.target.value))}
            style={{
              width: 60,
              padding: '0.25rem 0.5rem',
              border: '1px solid var(--border-color)',
              borderRadius: 4,
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: '0.875rem',
            }}
          />
        </label>

        <button
          className="btn-primary"
          disabled={nodes.length === 0}
          onClick={() => setIsPreviewing(true)}
          style={{ marginLeft: 'auto', opacity: nodes.length === 0 ? 0.5 : 1 }}
        >
          Preview Puzzle ▶
        </button>
      </div>
    </main>
  )
}
```

**Step 2: Commit**

```bash
git add src/app/playground/page.tsx
git commit -m "feat: add playground page"
```

---

### Task 6: Verify build passes

**Step 1: Run the build**

```bash
npm run build
```

Expected: no TypeScript errors, no build failures.

If there are errors, fix them before committing.

**Step 2: Final commit (if any fixes needed)**

```bash
git add -p
git commit -m "fix: resolve playground build errors"
```

---

## Notes

- The `Game` component currently wraps itself in a full `min-h-screen` div with `backgroundColor: var(--bg-primary)`. In preview mode this will still render fine inside `<main>`.
- Node IDs must be single characters (the edge format `ed[0]`/`ed[1]` in `helpers.tsx` relies on this). The builder enforces this by using `a`–`z`.
- Edges with duplicate nodes (e.g., `"aa"`) are impossible since we check `selectedId !== existing.id` before creating.
- The `Reorder.Item` `key` includes the index (`color + i`) because duplicate hex values would otherwise cause React key collisions.
- Mobile: the two-column grid will need a responsive breakpoint. Add `@media (max-width: 640px) { grid-template-columns: 1fr; }` inline or via Tailwind's `sm:` prefix if needed.
