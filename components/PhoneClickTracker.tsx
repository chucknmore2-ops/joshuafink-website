'use client'

import { useEffect } from 'react'
import { onDocumentPhoneClick } from '@/lib/phone-click'

/**
 * One delegated click listener for every current and future tel: link.
 * Mounted from the root layout. The handler does not preventDefault, so
 * the dialer still opens on the click.
 */
export default function PhoneClickTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      onDocumentPhoneClick(event)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  return null
}
