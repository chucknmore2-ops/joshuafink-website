import type { Metadata } from 'next'
import ChooseRealtorPage from '@/components/ChooseRealtorPage'
import { franklinChooseRealtorPage } from '@/lib/choose-realtor'

const page = franklinChooseRealtorPage()

export const metadata: Metadata = page.metadata

export default function FranklinChooseRealtorRoute() {
  return <ChooseRealtorPage page={page} />
}
