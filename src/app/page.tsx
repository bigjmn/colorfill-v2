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
