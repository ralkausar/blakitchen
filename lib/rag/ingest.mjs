import { createClient } from '@supabase/supabase-js'
import { documents } from './knowledge-base.js'
import { config } from 'dotenv'
import ws from 'ws'

config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { realtime: { transport: ws } }
)

const GEMINI_API_KEY = process.env.GEMINI_API_KEY

async function getEmbedding(text) {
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
  if (!data.embedding) {
    throw new Error(JSON.stringify(data))
  }
  return data.embedding.values
}

async function ingest() {
  console.log(`🚀 Memulai ingest ${documents.length} dokumen...`)

  // Cek dimensi embedding dulu
  console.log('🔍 Mengecek dimensi embedding...')
  const testEmb = await getEmbedding('test')
  const dim = testEmb.length
  console.log(`📐 Dimensi embedding: ${dim}`)

  // Cek apakah kolom embedding di tabel sudah sesuai dimensi
  // Hapus data lama
  const { error: deleteError } = await supabase
    .from('knowledge_base')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')

  if (deleteError) {
    console.error('❌ Gagal hapus data lama:', deleteError.message)
    return
  }
  console.log('🗑️ Data lama berhasil dihapus.')

  for (let i = 0; i < documents.length; i++) {
    const doc = documents[i]
    console.log(`📄 Memproses ${i + 1}/${documents.length}: ${doc.metadata.topic}`)

    try {
      const embedding = await getEmbedding(doc.content)

      const { error } = await supabase
        .from('knowledge_base')
        .insert({
          content: doc.content,
          metadata: doc.metadata,
          embedding: JSON.stringify(embedding),
        })

      if (error) {
        console.error(`❌ Gagal simpan dokumen ${i + 1}:`, error.message)
      } else {
        console.log(`✅ Dokumen ${i + 1} berhasil disimpan.`)
      }

      await new Promise(r => setTimeout(r, 600))
    } catch (err) {
      console.error(`❌ Error dokumen ${i + 1}:`, err.message)
    }
  }

  console.log('🎉 Ingest selesai!')
  process.exit(0)
}

ingest()
