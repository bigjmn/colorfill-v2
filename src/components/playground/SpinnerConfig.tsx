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

  const duplicateColor = (index: number) => {
    const next = [...colors]
    next.splice(index + 1, 0, colors[index])
    onChange(next)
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
              onClick={() => duplicateColor(i)}
              style={{ padding: '0.2rem 0.5rem', margin: 0, fontSize: '0.8rem' }}
              title="Duplicate"
            >
              ⧉
            </button>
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
