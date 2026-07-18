import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'
import ws from 'ws'

config({ path: '.env.local' })

const GEMINI_API_KEY = process.env.GEMINI_API_KEY

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { realtime: { transport: ws } }
)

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

console.log('Step 1: Embedding...')
const emb = await embedQuery('halo')
console.log('✅ Embedding OK, length:', emb.length)

console.log('Step 2: Retrieval...')
const { data, error } = await supabase.rpc('match_documents', {
  query_embedding: emb,
  match_threshold: 0.3,
  match_count: 4
})
if (error) {
  console.log('❌ RETRIEVAL ERROR:', JSON.stringify(error, null, 2))
} else {
  console.log('✅ Retrieval OK, docs found:', data.length)
}

console.log('Step 3: Generate...')
const genRes = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: 'halo, test' }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 100 }
    })
  }
)
const genData = await genRes.json()
console.log('Generate result:', JSON.stringify(genData, null, 2).slice(0, 500))

process.exit(0)
