import { createClient } from '@/lib/supabase/server'

export async function getActiveKitchenAndLocation() {
  const supabase = await createClient()

  const { data: kitchen, error: kitchenError } = await supabase
    .from('kitchens')
    .select('id, name, slug')
    .eq('is_active', true)
    .single()

  if (kitchenError || !kitchen) {
    throw new Error('Tidak ada kitchen yang aktif saat ini')
  }

const { data: location, error: locError } = await supabase
    .from('locations')
    .select('*')
    .eq('kitchen_id', kitchen.id)
    .eq('is_active', true)
    .single()

  if (locError || !location) {
    throw new Error('Kitchen aktif belum memiliki lokasi aktif')
  }

  return { kitchen, location }
}