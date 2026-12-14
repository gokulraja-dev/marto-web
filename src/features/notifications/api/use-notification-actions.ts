import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import { notificationHref } from '../notification-types'
import type { AppNotification } from '../types'
import { useMarkAllNotificationsRead, useMarkNotificationRead } from './use-notifications'

type Role = 'SELLER' | 'BUYER'

/**
 * Shared behaviour for every notification surface (bell popover and notification centre):
 * select = mark read, then follow the link; mark one; mark all. Nothing is optimistic: the
 * mutations refetch, so counts and lists always mirror the server.
 */
export function useNotificationActions(role: Role, onNavigate?: () => void) {
  const navigate = useNavigate()
  const markOne = useMarkNotificationRead()
  const markAll = useMarkAllNotificationsRead()
  const [error, setError] = useState<string>()
  const [notice, setNotice] = useState<string>()
  const [markingId, setMarkingId] = useState<number>()
  // Synchronous guard: rapid clicks can fire before `isPending` re-renders.
  const busy = useRef(false)

  const reset = () => {
    setError(undefined)
    setNotice(undefined)
  }

  /** Returns true when it ended up navigating. */
  async function select(n: AppNotification) {
    if (busy.current) return false
    const href = notificationHref(n, role)
    reset()
    if (n.is_read) {
      if (href) {
        onNavigate?.()
        navigate(href)
        return true
      }
      return false
    }
    busy.current = true
    setMarkingId(n.id)
    try {
      await markOne.mutateAsync(n.id)
    } catch (e) {
      // 404 = missing or already read elsewhere (the refetch shows the truth). Anything else:
      // it was NOT marked read, so say so and don't navigate.
      if (getErrorStatus(e) !== 404) {
        setError(
          `Couldn’t mark this notification as read. ${getErrorMessage(e, 'Please try again.')}`,
        )
        busy.current = false
        setMarkingId(undefined)
        return false
      }
    }
    busy.current = false
    setMarkingId(undefined)
    if (href) {
      onNavigate?.()
      navigate(href)
      return true
    }
    return false
  }

  /** Mark one as read without leaving the page. */
  async function markRead(n: AppNotification) {
    if (busy.current || n.is_read) return
    reset()
    busy.current = true
    setMarkingId(n.id)
    try {
      await markOne.mutateAsync(n.id)
      setNotice('Marked as read.')
    } catch (e) {
      if (getErrorStatus(e) !== 404) {
        setError(`Couldn’t mark this as read. ${getErrorMessage(e, 'Please try again.')}`)
      }
    } finally {
      busy.current = false
      setMarkingId(undefined)
    }
  }

  async function readAll() {
    if (busy.current) return
    busy.current = true
    reset()
    try {
      const res = await markAll.mutateAsync()
      setNotice(res.message)
    } catch (e) {
      setError(`Couldn’t mark all as read. ${getErrorMessage(e, 'Please try again.')}`)
    } finally {
      busy.current = false
    }
  }

  return {
    select,
    markRead,
    readAll,
    error,
    notice,
    markingId,
    clear: reset,
    markingAll: markAll.isPending,
    pending: markingId !== undefined || markAll.isPending,
  }
}
