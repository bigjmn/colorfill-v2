'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Node, Edge } from '@/types/game'
import { corToPos } from '@/lib/helpers'

interface PuzzleGraphProps {
  graphNodes: Node[]
  setGraphNodes: React.Dispatch<React.SetStateAction<Node[]>>
  initialEdges: Edge[]
  spinnerColor: string
  setSpinCount: React.Dispatch<React.SetStateAction<number>>
  allEdges: React.ReactElement[]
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

  const maxCor = graphNodes.length
    ? Math.max(...graphNodes.flatMap((n) => [n.corX, n.corY]))
    : 2
  const viewBoxSize = (maxCor + 1) * 100

  return (
    <svg
      style={{ width: '80%', height: '80%', maxWidth: 500 }}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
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
