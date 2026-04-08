'use client'

import { useState, useCallback } from 'react'
import { Node, Edge } from '@/types/game'
import { corToPos } from '@/lib/helpers'

interface GraphBuilderProps {
  nodes: Node[]
  edges: Edge[]
  onChange: (nodes: Node[], edges: Edge[]) => void
  gridSize: number
}

const NODE_IDS = 'abcdefghijklmnopqrstuvwxyz'.split('')

function nextId(nodes: Node[]): string {
  const used = new Set(nodes.map((n) => n.id))
  return NODE_IDS.find((id) => !used.has(id)) ?? 'z'
}

function makeEdgeKey(a: string, b: string): Edge {
  return [a, b].sort().join('') as Edge
}

export default function GraphBuilder({ nodes, edges, onChange, gridSize }: GraphBuilderProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [jsonText, setJsonText] = useState('')
  const [jsonError, setJsonError] = useState(false)

  const syncedJson = JSON.stringify({ nodes, edges }, null, 2)

  const handleSlotClick = useCallback(
    (corX: number, corY: number) => {
      const existing = nodes.find((n) => n.corX === corX && n.corY === corY)

      if (!existing) {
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

  const slots = Array.from({ length: gridSize }, (_, y) =>
    Array.from({ length: gridSize }, (_, x) => ({ x, y }))
  ).flat()

  return (
    <div className="flex flex-col items-center gap-3">
      <svg
        viewBox={`0 0 ${gridSize * 100} ${gridSize * 100}`}
        style={{ width: '100%', maxWidth: 320, border: '1px solid var(--border-color)', borderRadius: 6, background: 'var(--bg-secondary)' }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Grid dots */}
        {slots.map(({ x, y }) => (
          <circle
            key={`dot-${x}-${y}`}
            cx={corToPos(x)}
            cy={corToPos(y)}
            r={6}
            fill="#94a3b8"
            style={{ cursor: 'pointer' }}
            onClick={() => handleSlotClick(x, y)}
          />
        ))}

        {/* Edges */}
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
