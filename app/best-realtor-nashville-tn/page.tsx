import type { Metadata } from 'next'
import ChooseRealtorPage from '@/components/ChooseRealtorPage'
import { nashvilleChooseRealtorPage } from '@/lib/choose-realtor'

const page = nashvilleChooseRealtorPage()

export const metadata: Metadata = page.metadata

export default function NashvilleChooseRealtorRoute() {
  return <ChooseRealtorPage page={page} />
}
