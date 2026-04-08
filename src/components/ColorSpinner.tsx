'use client'

import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'

interface ColorSpinnerProps {
  colorlist: string[]
  spincount: number
}

function spinnerDots(colorlist: string[]) {
  return colorlist.map((c, i) => ({
    c,
    i,
    centerX: 100 + 50 * Math.cos((3 * Math.PI) / 2 + (2 * Math.PI * i) / colorlist.length),
    centerY: 100 - 50 * Math.sin((3 * Math.PI) / 2 + (2 * Math.PI * i) / colorlist.length),
  }))
}

export default function ColorSpinner({ colorlist, spincount }: ColorSpinnerProps) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  const dots = spinnerDots(colorlist)
  const svgStyle = { width: '40%', height: '40%', maxWidth: 300 }

  if (!mounted) {
    return (
      <svg style={svgStyle} viewBox="0 0 200 200">
        {dots.map(({ c, i, centerX, centerY }) => (
          <g key={i}>
            <line x1={100} y1={100} x2={centerX} y2={centerY} style={{ stroke: 'gray', strokeWidth: 4 }} />
            <circle cx={centerX} cy={centerY} stroke="black" fill={c} r={10} />
          </g>
        ))}
      </svg>
    )
  }

  return (
    <motion.svg
      animate={{ rotate: spincount * (360 / colorlist.length) }}
      style={svgStyle}
      viewBox="0 0 200 200"
    >
      {dots.map(({ c, i, centerX, centerY }) => (
        <g key={i}>
          <line x1={100} y1={100} x2={centerX} y2={centerY} style={{ stroke: 'gray', strokeWidth: 4 }} />
          <motion.circle
            animate={{ scale: spincount % colorlist.length === i ? 2 : 1 }}
            cx={centerX}
            cy={centerY}
            stroke="black"
            fill={c}
            r={10}
          />
        </g>
      ))}
    </motion.svg>
  )
}
