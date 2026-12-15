import { createContext } from 'react'

/**
 * True inside workspace shells (seller, admin) whose <main> already sets width and padding;
 * `Container` then only passes its className through.
 */
export const FlushContainerContext = createContext(false)
