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
