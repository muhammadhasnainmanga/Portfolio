import { create } from 'zustand'
import { portfolioSections, previewCardIds, showcases, type SectionId } from './data'
import { SoundEngine } from './SoundEngine'

export type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight'
export type Square = [number, number]
export type PortfolioPiece = { id: SectionId; type: PieceType; square: Square }

type State = {
  pieces: PortfolioPiece[]
  selectedPiece: SectionId | null
  activeId: string | null
  muted: boolean
  detailOpen: boolean
  tourIndex: number
  resetVersion: number
  selectPiece: (id: SectionId) => void
  focusShowcase: (id: string) => void
  toggleMute: () => void
  setDetail: (open: boolean) => void
  tour: () => void
  recenterBoard: () => void
  clearSelection: () => void
}

export const usePortfolioStore = create<State>((set, get) => ({
  pieces: portfolioSections.map(({ id, piece, position }) => ({ id, type: piece, square: position })),
  selectedPiece: null,
  activeId: null,
  muted: true,
  detailOpen: false,
  tourIndex: -1,
  resetVersion: 0,
  selectPiece: (sectionId) => {
    const firstPreviewId = previewCardIds[sectionId]?.[0]
    const item = showcases.find((showcase) => showcase.id === firstPreviewId)
    if (!item) return
    SoundEngine.pickup(get().muted)
    set({ selectedPiece: sectionId, activeId: item.id, detailOpen: false })
  },
  focusShowcase: (id) => {
    const item = showcases.find((showcase) => showcase.id === id)
    if (!item) return
    set({ selectedPiece: item.sectionId, activeId: id, detailOpen: false })
  },
  toggleMute: () => {
    const muted = !get().muted
    set({ muted })
    SoundEngine.setAmbient(!muted)
  },
  setDetail: (detailOpen) => set({ detailOpen }),
  recenterBoard: () => set((state) => ({ resetVersion: state.resetVersion + 1 })),
  clearSelection: () => set({ selectedPiece: null, activeId: null, detailOpen: false }),
  tour: () => {
    const nextIndex = (get().tourIndex + 1) % showcases.length
    const item = showcases[nextIndex]
    set({ tourIndex: nextIndex, selectedPiece: item.sectionId, activeId: item.id, detailOpen: false })
  },
}))
