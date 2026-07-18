import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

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
  // fallback kategori lama (jika ada data lama)
  nasi: 'Makanan Berat',
  mie: 'Makanan Berat',
  mie_ayam: 'Makanan Berat',
  ceker: 'Makanan Ringan',
  cireng: 'Makanan Ringan',
  lainnya: 'Lainnya',
}
// ─────────────────────────────────────────────────────────────────────────────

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

// ─── Ambil semua menu real-time dari tabel menus ─────────────────────────────
async function fetchMenusContext(useMalay) {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('menus')
    .select('name, description, price_my, price_id, category, is_available')
    .order('category')

  if (error || !data || data.length === 0) return ''

  // Kelompokkan per kategori
  const grouped = {}
  for (const item of data) {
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
        ? `RM ${item.price_my}`
        : `Rp ${Number(item.price_id).toLocaleString('id-ID')}`
      lines.push(`- ${item.name} ${status}: ${price} — ${item.description}`)
    }
  }

  return lines.join('\n')
}
// ─────────────────────────────────────────────────────────────────────────────

function formatHistory(history) {
  if (!history || history.length === 0) return ''
  return history.slice(-5)
    .map(msg => `${msg.role === 'user' ? 'Pelanggan' : 'Asisten'}: ${msg.text}`)
    .join('\n')
}

async function generateAnswer(question, ragContext, menuContext, location, currency, history) {
  const useMalay = isMalaysia(location)
  const historyText = formatHistory(history)

  const systemPrompt = useMalay
    ? `Anda adalah asisten virtual Blakitchen, perniagaan masakan rumahan.
Lokasi aktif sekarang: ${location} (mata wang: ${currency})

== SENARAI MENU TERKINI (DATA LANGSUNG DARI SISTEM) ==
${menuContext || 'Tiada data menu tersedia.'}
== AKHIR SENARAI MENU ==

== MAKLUMAT TAMBAHAN ==
${ragContext || 'Tiada maklumat tambahan.'}
== AKHIR MAKLUMAT TAMBAHAN ==

${historyText ? `Sejarah perbualan sebelum ini:
---
${historyText}
---` : ''}

Arahan:
- WAJIB jawab dalam Bahasa Melayu Malaysia sepenuhnya
- Gunakan sapaan "Anda" dan gaya bahasa mesra dan sopan
- Jawab ringkas dan jelas, maksimum 3-4 ayat
- Untuk soalan tentang menu atau harga, UTAMAKAN data dari SENARAI MENU TERKINI di atas
- Harga yang betul untuk lokasi Malaysia adalah harga RM (price_my)
- Jika item statusnya (Habis), beritahu pelanggan item tersebut sedang tidak tersedia
- Jika tiada maklumat yang relevan, arahkan ke WhatsApp admin
- Jangan mengarang maklumat yang tiada dalam konteks`

    : `Kamu adalah asisten virtual Blakitchen, bisnis masakan rumahan Indonesia.
Lokasi aktif sekarang: ${location} (mata uang: ${currency})

== DAFTAR MENU TERKINI (DATA LANGSUNG DARI SISTEM) ==
${menuContext || 'Tidak ada data menu tersedia.'}
== AKHIR DAFTAR MENU ==

== INFORMASI TAMBAHAN ==
${ragContext || 'Tidak ada informasi tambahan.'}
== AKHIR INFORMASI TAMBAHAN ==

${historyText ? `Riwayat percakapan sebelumnya:
---
${historyText}
---` : ''}

Instruksi:
- Jawab dengan ramah dan natural dalam Bahasa Indonesia
- Jawab singkat dan jelas, maksimal 3-4 kalimat
- Untuk pertanyaan tentang menu atau harga, UTAMAKAN data dari DAFTAR MENU TERKINI di atas
- Harga yang benar untuk lokasi Indonesia adalah harga Rp (price_id)
- Jika item statusnya (Habis), beritahu pelanggan item tersebut sedang tidak tersedia
- Jika tidak ada informasi yang relevan, arahkan ke WhatsApp admin
- Jangan mengarang informasi yang tidak ada di konteks`

  const questionLabel = useMalay ? 'Soalan pelanggan sekarang' : 'Pertanyaan pelanggan saat ini'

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
          temperature: 0.3,
          maxOutputTokens: 400,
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

export async function POST(request) {
  try {
    const { message, location, currency, history } = await request.json()

    const useMalay = isMalaysia(location)

    if (!message?.trim()) {
      return NextResponse.json({
        reply: useMalay
          ? 'Soalan tidak boleh kosong.'
          : 'Pertanyaan tidak boleh kosong.'
      })
    }

    // Jalankan embedding + fetch menu secara paralel agar lebih cepat
    const [queryEmbedding, menuContext] = await Promise.all([
      embedQuery(message),
      fetchMenusContext(useMalay)
    ])

    const relevantDocs = await retrieveDocuments(queryEmbedding)

    // RAG context dari knowledge_base (info umum: cara order, pembayaran, dll)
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
        .limit(3)
      ragContext = data?.map(d => d.content).join('\n\n') || ''
    }

    const reply = await generateAnswer(message, ragContext, menuContext, location, currency, history)

    return NextResponse.json({ reply })

  } catch (err) {
    console.error('RAG Chat error:', err)
    return NextResponse.json({
      reply: 'Maaf, terjadi kesalahan. Silakan hubungi admin via WhatsApp ya!'
    })
  }
}