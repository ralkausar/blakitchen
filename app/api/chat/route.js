import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getActiveKitchenAndLocation } from '@/lib/getActiveKitchen'

export const dynamic = 'force-dynamic'

const GEMINI_API_KEY = process.env.GEMINI_API_KEY

// ─── Deteksi apakah lokasi Malaysia ─────────────────────────────────────────
function isMalaysia(location) {
  if (!location) return false
  const loc = location.toLowerCase()
  return loc.includes('malaysia') || loc === 'my'
}

// ─── Label kategori yang ramah untuk ditampilkan AI ─────────────────────────
const CATEGORY_LABEL = {
  makanan_berat: 'Makanan Berat',
  makanan_ringan: 'Makanan Ringan',
  makanan_penutup: 'Makanan Penutup',
  minuman: 'Minuman',
  nasi: 'Makanan Berat',
  mie: 'Makanan Berat',
  mie_ayam: 'Makanan Berat',
  ceker: 'Makanan Ringan',
  cireng: 'Makanan Ringan',
  lainnya: 'Lainnya',
}

async function embedQuery(text) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'models/gemini-embedding-001',
        content: { parts: [{ text }] }
      })
    }
  )
  const data = await res.json()
  if (!data.embedding) throw new Error('Embedding gagal: ' + JSON.stringify(data))
  return data.embedding.values
}

async function retrieveDocuments(queryEmbedding) {
  const supabase = createAdminClient()
  const { data, error } = await supabase.rpc('match_documents', {
    query_embedding: queryEmbedding,
    match_threshold: 0.3,
    match_count: 4
  })
  if (error) {
    console.error('Retrieval error:', error)
    return []
  }
  return data || []
}

// ─── Ambil menu real-time HANYA untuk lokasi aktif ──────────────────────────
async function fetchMenusContext(useMalay, kitchenId) {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('menus')
    .select('name, description, price_my, price_id, category, is_available')
    .eq('kitchen_id', kitchenId)
    .is('deleted_at', null)
    .order('category')

  if (error || !data || data.length === 0) return ''

  const activeCountry = useMalay ? 'MY' : 'ID'

  const filtered = data.filter(item => {
    if (!item.countries || item.countries.length === 0) {
      return useMalay
        ? item.price_my && Number(item.price_my) > 0
        : item.price_id && Number(item.price_id) > 0
    }
    return item.countries.includes(activeCountry)
  })

  if (filtered.length === 0) return ''

  const grouped = {}
  for (const item of filtered) {
    const cat = CATEGORY_LABEL[item.category] || item.category || 'Lainnya'
    if (!grouped[cat]) grouped[cat] = []
    grouped[cat].push(item)
  }

  const lines = []
  for (const [cat, items] of Object.entries(grouped)) {
    lines.push(`\n[${cat}]`)
    for (const item of items) {
      const status = item.is_available === false ? '(Habis)' : '(Tersedia)'
      const price = useMalay
        ? `RM ${parseFloat(item.price_my).toFixed(2)}`
        : `Rp ${Number(item.price_id).toLocaleString('id-ID')}`
      lines.push(`- ${item.name} ${status}: ${price}`)
    }
  }

  lines.push('\n[Detail menu jika ditanya lebih lanjut]')
  for (const item of filtered) {
    if (item.description) {
      const price = useMalay
        ? `RM ${parseFloat(item.price_my).toFixed(2)}`
        : `Rp ${Number(item.price_id).toLocaleString('id-ID')}`
      lines.push(`- ${item.name} (${price}): ${item.description}`)
    }
  }

  return lines.join('\n')
}

function formatHistory(history) {
  if (!history || history.length === 0) return ''
  return history.slice(-5)
    .map(msg => `${msg.role === 'user' ? 'Pelanggan' : 'Asisten'}: ${msg.text}`)
    .join('\n')
}

async function generateAnswer(question, ragContext, menuContext, location, currency, history) {
  const useMalay = isMalaysia(location)
  const historyText = formatHistory(history)
  const locationLabel = useMalay ? 'Malaysia' : 'Indonesia'

  const systemPrompt = useMalay
    ? `Anda adalah asisten virtual Blakitchen, perniagaan masakan rumahan Indonesia.
Lokasi aktif sekarang: ${locationLabel} (mata wang: ${currency})
PENTING: Anda HANYA boleh menyebut menu dan harga yang ada dalam SENARAI MENU DI BAWAH. Jangan sebut mana-mana menu atau harga yang tidak ada dalam senarai ini.

== SENARAI MENU TERKINI UNTUK ${locationLabel.toUpperCase()} (DATA LANGSUNG DARI SISTEM - SELALU GUNAKAN INI UNTUK SOALAN MENU/HARGA) ==
${menuContext || 'Tiada menu tersedia buat masa ini.'}
== AKHIR SENARAI MENU ==

== MAKLUMAT UMUM (CARA ORDER, FAQ, KONTAK, DLL) ==
${ragContext || 'Tiada maklumat tambahan.'}
== AKHIR MAKLUMAT UMUM ==

${historyText ? `Sejarah perbualan:\n---\n${historyText}\n---` : ''}

Arahan WAJIB:
1. Jawab dalam Bahasa Melayu Malaysia sepenuhnya
2. Gunakan sapaan "Anda" dan gaya bahasa mesra
3. Untuk SEMUA soalan tentang menu, harga, atau ketersediaan — WAJIB gunakan SENARAI MENU TERKINI sahaja
4. JANGAN sebut menu atau harga dari sumber lain atau dari memori anda
5. Jika menu tidak ada dalam senarai, katakan ia tidak tersedia di ${locationLabel}
6. Item bertanda (Habis) tidak boleh dipesan
7. Semasa ditanya senarai menu atau harga — tunjukkan HANYA nama dan harga, TANPA penerangan
8. Semasa ditanya detail satu menu (contoh: "cireng ayam tu apa?") — sebutkan penerangannya dari [Detail menu jika ditanya lebih lanjut]
9. Jawab LENGKAP — jika ditanya semua menu, senaraikan SEMUA menu beserta harga
10. Jangan potong jawaban di tengah
11. Jika tiada maklumat relevan, arahkan ke WhatsApp admin`

    : `Kamu adalah asisten virtual Blakitchen, bisnis masakan rumahan Indonesia.
Lokasi aktif sekarang: ${locationLabel} (mata uang: ${currency})
PENTING: Kamu HANYA boleh menyebut menu dan harga yang ada dalam DAFTAR MENU DI BAWAH. Jangan sebut menu atau harga yang tidak ada dalam daftar ini.

== DAFTAR MENU TERKINI UNTUK ${locationLabel.toUpperCase()} (DATA LANGSUNG DARI SISTEM - SELALU GUNAKAN INI UNTUK PERTANYAAN MENU/HARGA) ==
${menuContext || 'Tidak ada menu tersedia saat ini.'}
== AKHIR DAFTAR MENU ==

== INFORMASI UMUM (CARA ORDER, FAQ, KONTAK, DLL) ==
${ragContext || 'Tidak ada informasi tambahan.'}
== AKHIR INFORMASI UMUM ==

${historyText ? `Riwayat percakapan:\n---\n${historyText}\n---` : ''}

Instruksi WAJIB:
1. Jawab dalam Bahasa Indonesia yang ramah dan natural
2. Untuk SEMUA pertanyaan tentang menu, harga, atau ketersediaan — WAJIB gunakan DAFTAR MENU TERKINI saja
3. JANGAN sebut menu atau harga dari sumber lain atau dari memori kamu
4. Jika menu tidak ada dalam daftar, katakan tidak tersedia di ${locationLabel}
5. Item bertanda (Habis) tidak bisa dipesan, beritahu pelanggan
6. Saat ditanya daftar menu atau harga — tampilkan HANYA nama dan harga, TANPA deskripsi
7. Saat ditanya detail satu menu spesifik (contoh: "cireng ayam itu apa?") — sebutkan deskripsinya dari bagian [Detail menu jika ditanya lebih lanjut]
8. Jawab LENGKAP — jika ditanya semua menu, sebutkan SEMUA menu yang tersedia beserta harganya
9. Jangan potong jawaban di tengah
10. Jika tidak ada informasi relevan, arahkan ke WhatsApp admin`

  const questionLabel = useMalay ? 'Soalan pelanggan' : 'Pertanyaan pelanggan'

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [{ text: systemPrompt + `\n\n${questionLabel}: ` + question }]
        }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1500,
        }
      })
    }
  )
  const data = await res.json()

  const fallback = useMalay
    ? 'Maaf, saya tidak dapat menjawab buat masa ini. Sila hubungi admin melalui WhatsApp.'
    : 'Maaf, saya tidak bisa menjawab saat ini. Silakan hubungi admin via WhatsApp.'

  return data.candidates?.[0]?.content?.parts?.[0]?.text || fallback
}

// ─── Simpan log percakapan ke Supabase ──────────────────────────────────────
async function logChatToDatabase(sessionId, userMessage, botResponse, location) {
  try {
    const supabase = createAdminClient()
    const { error } = await supabase.from('chatbot_logs').insert({
      session_id: sessionId || 'unknown',
      user_message: userMessage,
      bot_response: botResponse,
      location_context: location || 'Indonesia'
    })
    if (error) {
      console.error('Gagal simpan chatbot log:', error)
    }
  } catch (err) {
    console.error('Gagal simpan chatbot log:', err)
  }
}

export async function POST(request) {
  try {
    const { message, location, currency, history, sessionId } = await request.json()

    const useMalay = isMalaysia(location)

    if (!message?.trim()) {
      return NextResponse.json({
        reply: useMalay
          ? 'Soalan tidak boleh kosong.'
          : 'Pertanyaan tidak boleh kosong.'
      })
    }

let kitchen
    try {
      const result = await getActiveKitchenAndLocation()
      kitchen = result.kitchen
    } catch (err) {
      return NextResponse.json({ reply: 'Maaf, layanan sedang tidak tersedia saat ini.' })
    }

    // Jalankan embedding + fetch menu secara paralel
    const [queryEmbedding, menuContext] = await Promise.all([
      embedQuery(message),
      fetchMenusContext(useMalay, kitchen.id)
    ])

    const relevantDocs = await retrieveDocuments(queryEmbedding)

    let ragContext = ''
    if (relevantDocs.length > 0) {
      ragContext = relevantDocs
        .map((doc, i) => `[Info ${i + 1}]\n${doc.content}`)
        .join('\n\n')
    } else {
      const supabase = createAdminClient()
      const { data } = await supabase
        .from('knowledge_base')
        .select('content')
        .eq('kitchen_id', kitchen.id)
        .limit(3)
      ragContext = data?.map(d => d.content).join('\n\n') || ''
    }

    const reply = await generateAnswer(message, ragContext, menuContext, location, currency, history)

    // Simpan log percakapan ke Supabase (tidak menunggu, tidak blocking response ke user)
    logChatToDatabase(sessionId, message, reply, location)

    return NextResponse.json({ reply })

  } catch (err) {
    console.error('RAG Chat error:', err)
    return NextResponse.json({
      reply: 'Maaf, terjadi kesalahan. Silakan hubungi admin via WhatsApp ya!'
    })
  }
}