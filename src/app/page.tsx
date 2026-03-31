import { adminFirestore } from '@/lib/firebase-admin-config'
import Game from '@/components/Game'
import { PuzzleData } from '@/types/game'

// Force dynamic rendering since we need Firebase at runtime
export const dynamic = 'force-dynamic'

async function getGame(): Promise<PuzzleData> {
  if (!adminFirestore) {
    throw new Error('Firebase not initialized. Please configure FIREBASE_SECRET_KEY environment variable.')
  }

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
