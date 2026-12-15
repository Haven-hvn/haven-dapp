'use client'

/**
 * LibraryScrollRestore — remembers the library <main> scroll position for the
 * current pathname+query (sessionStorage) and restores it on mount, so
 * returning from a watch page lands back where you were browsing instead of
 * the top. Renders nothing; drives the #content scroller from LibraryLayout.
 */

import { useEffect } from 'react'

const STORAGE_KEY = 'haven-dapp:scroll:v1'

export function LibraryScrollRestore() {
  useEffect(() => {
    const el = document.getElementById('content')
    if (!el) return
    const routeKey = window.location.pathname + window.location.search

    // Restore (twice: content may still be skeleton-short on first paint).
    let savedTop = 0
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY)
      const saved = raw ? (JSON.parse(raw) as { key?: unknown; top?: unknown }) : null
      if (saved && saved.key === routeKey && typeof saved.top === 'number' && Number.isFinite(saved.top) && saved.top > 0) {
        savedTop = saved.top
      }
    } catch {
      // ignore unavailable storage
    }
    let retryTimer: number | undefined
    if (savedTop > 0) {
      el.scrollTop = savedTop
      retryTimer = window.setTimeout(() => {
        if (el.scrollTop === 0) el.scrollTop = savedTop
      }, 350)
    }

    let timer: number | undefined
    const save = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ key: routeKey, top: el.scrollTop }))
      } catch {
        // ignore unavailable storage
      }
    }
    const onScroll = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(save, 300)
    }
    const onPageHide = () => {
      window.clearTimeout(timer)
      save()
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pagehide', onPageHide)
    return () => {
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('pagehide', onPageHide)
      window.clearTimeout(timer)
      window.clearTimeout(retryTimer)
      save()
    }
  }, [])

  return null
}
