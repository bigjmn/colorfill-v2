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
