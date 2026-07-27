import { getActiveKitchenAndLocation } from '@/lib/getActiveKitchen'
import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const { location } = await getActiveKitchenAndLocation()
    return NextResponse.json({ location })
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 404 })
  }
}