import type { Metadata } from 'next'
import ChooseRealtorPage from '@/components/ChooseRealtorPage'
import { brentwoodChooseRealtorPage } from '@/lib/choose-realtor'

const page = brentwoodChooseRealtorPage()

export const metadata: Metadata = page.metadata

export default function BrentwoodChooseRealtorRoute() {
  return <ChooseRealtorPage page={page} />
}
