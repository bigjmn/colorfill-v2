# ColorFill Game - TypeScript Recreation Design

**Date:** 2026-03-31
**Project:** Recreate graph-filler game in TypeScript with dark mode

## Overview

Recreate the ColorFill graph-filling puzzle game from JavaScript to TypeScript, maintaining all original functionality while adding a dark mode feature. The game involves filling a graph by clicking empty nodes, which colors them and clears adjacent nodes of the same color.

## Architecture & Project Structure

### Directory Organization
```
src/
├── app/
│   ├── page.tsx              # Main game page (server component)
│   ├── layout.tsx            # Root layout with dark mode provider
│   └── globals.css           # Global styles + dark mode variables
├── components/
│   ├── Game.tsx              # Main game controller (client component)
│   ├── PuzzleGraph.tsx       # SVG graph rendering
│   ├── ColorSpinner.tsx      # Animated color wheel
│   ├── Navbar.tsx            # Navigation with dark mode toggle
│   ├── IntroModal.tsx        # Game instructions modal
│   └── CompletedModal.tsx    # Score/completion modal
├── hooks/
│   ├── useGameState.ts       # Game logic and state management
│   ├── useDarkMode.ts        # Dark mode toggle + persistence
│   └── useGraphNodes.ts      # Node click handler and color logic
├── lib/
│   ├── firebase-admin-config.ts  # Existing Firebase config
│   └── helpers.ts            # Edge rendering, scoring utilities
└── types/
    └── game.ts               # TypeScript interfaces
```

### Key TypeScript Types
```typescript
interface Node {
  id: string
  corX: number
  corY: number
  color: string
}

type Edge = string  // e.g., "ab", "bc"

interface PuzzleData {
  initialnodes: Node[]
  initialedges: Edge[]
  colorlist: string[]
  par: number
  optimum: number
}
```

## Dark Mode Implementation

### Theme System
CSS variables in `globals.css`:
```css
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f9fafb;
  --text-primary: #374151;
  --text-secondary: #6b7280;
  --primary-color: #7856ff;
  --border-color: #e5e7eb;
}

[data-theme="dark"] {
  --bg-primary: #111827;
  --bg-secondary: #1f2937;
  --text-primary: #f3f4f6;
  --text-secondary: #9ca3af;
  --primary-color: #9b7fff;
  --border-color: #374151;
}
```

### useDarkMode Hook
- Detects system preference via `window.matchMedia('(prefers-color-scheme: dark)')`
- Reads saved preference from localStorage on mount
- Provides `theme` and `toggleTheme()` to consumers
- Updates `document.documentElement.setAttribute('data-theme', theme)`

### Navbar Toggle
- Moon/sun icon button
- Calls `toggleTheme()` from useDarkMode
- Persists across sessions via localStorage
- Initially respects system settings

### Color Handling
- Graph nodes and edges use semantic colors where appropriate
- Game colors (red, blue, green, etc.) remain as-is for game mechanics

## Game Logic & Hooks

### useGameState Hook
Manages core game state:
```typescript
{
  spinCount: number           // Moves made
  gameOver: boolean          // All nodes filled
  showIntro: boolean         // Show intro modal
  showScore: boolean         // Show completion modal
  resetGame: () => void
  closeIntro: () => void
  closeModal: () => void
}
```

### useGraphNodes Hook
Handles graph interaction:
```typescript
{
  graphNodes: Node[]
  handleNodeClick: (nodeId: string) => void
}
```

**Click Logic:**
1. Only proceeds if clicked node is white (empty)
2. Sets clicked node to current spinner color
3. Clears all adjacent nodes that match the spinner color
4. Increments spin count
5. Auto-advances the color spinner

### Game Flow
1. Server component fetches puzzle from Firestore (async)
2. Passes initial data to `<Game>` client component
3. Game component orchestrates ColorSpinner, PuzzleGraph, modals
4. Each click triggers color logic, spinner rotates to next color
5. useEffect watches for completion (no white nodes remaining)
6. CompletedModal shows score with golf-style feedback

**Edge Checking:**
Uses `initialEdges` array (sorted node ID pairs like "ab") to determine adjacency.

## Components & Animation Details

### PuzzleGraph Component
- SVG viewBox: "0 0 300 300" for consistent scaling
- Renders edges first (gray lines connecting nodes)
- Then renders nodes as circles positioned via coordinates
- Uses `framer-motion`'s `<motion.circle>` for smooth color transitions
- Node click handler only fires when `node.color === 'white'`
- Edge detection: `initialEdges.includes([nodeA, nodeB].sort().join(''))`

### ColorSpinner Component
- Circular layout with colors around perimeter
- `<motion.svg>` with `animate={{rotate: spinCount * (360/colorlist.length)}}`
- Current color pulses: `animate={{scale: spinCount % colorlist.length === i ? 2 : 1}}`
- Gray spokes from center to each color circle
- Rotates smoothly as player makes moves

### Navbar Component
- Fixed/sticky at top
- "ColorFill" title on left
- Dark mode toggle button on right (moon/sun icon)
- Uses `useDarkMode` hook
- Clean design matching game aesthetic

### Modals (Intro & Completed)
- Overlay with semi-transparent backdrop
- Centered card with message
- CompletedModal calculates golf score (Eagle, Birdie, Par, Bogey)
- Shows retry button if score is above optimum
- Both use same card styling from globals.css

## Utilities & Helpers

### lib/helpers.ts Functions

**getEdges(nodelist, edgelist)**
- Converts edge strings ("ab") to SVG `<line>` elements
- Looks up node coordinates from nodelist
- Returns array of JSX line elements for rendering
- Lines styled with gray color and thick stroke width

**makeHeadline(finalscore, par)**
- Returns golf-themed messages based on score difference
- "Double Eagle!", "Eagle!", "Birdie!", "Par!", "Bogey!", etc.
- Adds personality to completion screen

**makeMessage(finalscore, par, optimum)**
- Compares final score to par and optimum
- Returns `{message: string, giveRetry: boolean}`
- Encourages retry if they can do better
- Congratulates if they hit optimum

## Firebase Data Flow

1. Server component in `app/page.tsx` calls async `getPuzzle()`
2. Fetches from Firestore: `adminFirestore.collection('puzzles').doc(puzzleId).get()`
3. Extracts: `initialnodes`, `initialedges`, `colorlist`, `par`, `optimum`
4. Passes as props to `<Game>` client component
5. Game uses data as initial state

## Styling & Dependencies

### Tailwind CSS Configuration
- Primary color: `#7856ff` (purple)
- Dark mode primary: `#9b7fff` (lighter for contrast)
- Custom button styles (btn-primary, btn-secondary) preserved
- Card, pill, and form styles from original maintained
- Responsive design: game container uses `min-w-fit` and percentage widths

### Custom CSS Classes
```css
.btn-primary: purple background, white text
.btn-secondary: gray background, dark text
.card: white bg, shadow, rounded corners (adapts in dark mode)
nav: border-bottom, flex layout with gap
```

### Dependencies
```json
{
  "framer-motion": "^11.x",    // Animations
  "tailwindcss": "^4.x",       // Already installed
  "firebase-admin": "^13.x"    // Already installed
}
```

### Error Handling
- Loading states for Firebase fetch
- Graceful fallback if puzzle data is missing
- Console warnings for development debugging
- Type guards to ensure data structure is valid

### Mobile Compatibility
- SVG uses percentage-based sizing with max-width
- Touch events work same as click events
- Modals are full-width on mobile
- Tailwind responsive classes for layout adjustments

## Implementation Notes

- All components use TypeScript with proper type annotations
- Server/client components clearly separated
- Custom hooks extract reusable logic
- Dark mode preference persists via localStorage
- System preference detection on first visit
- All original game mechanics preserved
- framer-motion provides smooth animations matching original
