import { create } from 'zustand'

export type ToastTone = 'success' | 'info' | 'warning' | 'danger'

export interface Toast {
  id: number
  title: string
  description?: string
  tone: ToastTone
}

interface ToastState {
  toasts: Toast[]
  push: (t: Omit<Toast, 'id' | 'tone'> & { tone?: ToastTone }) => number
  dismiss: (id: number) => void
}

let next = 1
const MAX = 4

/** Transient UI feedback only (client state). Never put server data here. */
export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: ({ tone = 'success', ...rest }) => {
    const id = next++
    set((s) => ({ toasts: [...s.toasts, { id, tone, ...rest }].slice(-MAX) }))
    return id
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

/** `toast({ title: 'Saved' })` from anywhere (event handlers, mutation callbacks). */
export const toast = (t: Parameters<ToastState['push']>[0]) => useToastStore.getState().push(t)
