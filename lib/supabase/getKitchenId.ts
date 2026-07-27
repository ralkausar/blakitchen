import { createClient } from '@/lib/supabase/server'

export async function getKitchenId() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Tidak ada admin yang login')
  }

  const kitchenId = user.app_metadata?.kitchen_id
  if (!kitchenId) {
    throw new Error('Akun admin ini belum terhubung ke kitchen manapun')
  }

  return kitchenId
}