'use client'

import { useState, useEffect, useRef } from 'react'

// ─── Konfigurasi bahasa berdasarkan lokasi ───────────────────────────────────
const LANG = {
  Malaysia: {
    greeting: `Halo! Saya Miky 👋\nMenu & Info Kitchen You — di sini untuk bantu jawab soalan tentang menu, harga, jadual, atau cara order!`,
    suggestions: ['Menu apa ye?', 'Bila nak buka?', 'Info akaun bank', 'Cara nak order'],
    placeholder: 'Taip soalan anda...',
    typing: 'Sedang menaip...',
    error: 'Maaf, berlaku ralat. Sila cuba lagi.',
    online: '● Dalam talian · Asisten Virtual Blakitchen',
  },
  Indonesia: {
    greeting: `Halo! Saya Miky 👋\nMenu & Info Kitchen You — siap bantu jawab pertanyaan soal menu, harga, jadwal, atau cara order!`,
    suggestions: ['Menu apa saja?', 'Kapan buka?', 'Info rekening', 'Cara order'],
    placeholder: 'Ketik pertanyaanmu...',
    typing: 'Mengetik...',
    error: 'Maaf, terjadi error. Silakan coba lagi.',
    online: '● Online · Asisten Virtual Blakitchen',
  },
}

function getLang(location) {
  const name = location?.name || ''
  if (name.toLowerCase().includes('malaysia') || name === 'MY') {
    return LANG.Malaysia
  }
  return LANG.Indonesia
}
// ─────────────────────────────────────────────────────────────────────────────

export default function ChatWidget({ location }) {
  const lang = getLang(location)

  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'bot', text: lang.greeting }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const sessionIdRef = useRef(null)

  useEffect(() => {
    if (!sessionIdRef.current) {
      sessionIdRef.current = 'session_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9)
    }
  }, [])

  useEffect(() => {
    const newLang = getLang(location)
    setMessages([{ role: 'bot', text: newLang.greeting }])
  }, [location?.name])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(text) {
    const userText = text || input.trim()
    if (!userText) return

    setMessages(prev => [...prev, { role: 'user', text: userText }])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          location: location?.name || 'Indonesia',
          currency: location?.currency || 'Rp',
          history: messages,
          sessionId: sessionIdRef.current
        })
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'bot', text: data.reply }])
    } catch {
      const currentLang = getLang(location)
      setMessages(prev => [...prev, { role: 'bot', text: currentLang.error }])
    } finally {
      setLoading(false)
    }
  }

  const currentLang = getLang(location)

  return (
    <>
      {/* Chat Window */}
      {isOpen && (
        <div style={{
          position: 'fixed', bottom: '84px', right: '24px',
          width: '340px', backgroundColor: '#fff',
          borderRadius: '20px', border: '1px solid #e5e7eb',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          zIndex: 1000, overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          maxHeight: '520px'
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, #F97316, #ea580c)',
            padding: '14px 16px',
            display: 'flex', alignItems: 'center', gap: '10px'
          }}>
            <div style={{
              width: '36px', height: '36px',
              backgroundColor: 'rgba(255,255,255,0.2)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '18px'
            }}><img src="/logo.png" alt="Blakitchen" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} /></div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: '700', color: '#fff' }}>
                Miky
              </div>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.85)' }}>
                {currentLang.online}
              </div>
            </div>
            <div
              onClick={() => setIsOpen(false)}
              style={{ marginLeft: 'auto', color: '#fff', cursor: 'pointer', fontSize: '18px', lineHeight: 1 }}
            >✕</div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: '12px',
            display: 'flex', flexDirection: 'column', gap: '10px',
            backgroundColor: '#f9fafb'
          }}>
            {messages.map((msg, i) => (
              <div key={i} style={{
                display: 'flex',
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                alignItems: 'flex-end', gap: '7px'
              }}>
                {msg.role === 'bot' && (
                  <div style={{
                    width: '26px', height: '26px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, #F97316, #ea580c)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '13px', flexShrink: 0
                  }}><img src="/logo.png" alt="Blakitchen" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} /></div>
                )}
                <div style={{
                  maxWidth: '220px', padding: '9px 12px',
                  borderRadius: msg.role === 'user' ? '14px 14px 3px 14px' : '14px 14px 14px 3px',
                  backgroundColor: msg.role === 'user' ? '#F97316' : '#fff',
                  color: msg.role === 'user' ? '#fff' : '#1a1a1a',
                  fontSize: '12px', lineHeight: '1.5',
                  border: msg.role === 'bot' ? '1px solid #f3f4f6' : 'none',
                  whiteSpace: 'pre-wrap'
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '7px' }}>
                <div style={{
                  width: '26px', height: '26px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, #F97316, #ea580c)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px'
                }}><img src="/logo.png" alt="Blakitchen" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} /></div>
                <div style={{
                  padding: '10px 14px', borderRadius: '14px 14px 14px 3px',
                  backgroundColor: '#fff', border: '1px solid #f3f4f6',
                  fontSize: '12px', color: '#9ca3af'
                }}>
                  {currentLang.typing}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {messages.length <= 2 && (
            <div style={{
              padding: '8px 12px', display: 'flex', gap: '6px',
              overflowX: 'auto', backgroundColor: '#fff',
              borderTop: '1px solid #f3f4f6'
            }}>
              {currentLang.suggestions.map((s, i) => (
                <button key={i} onClick={() => sendMessage(s)} style={{
                  padding: '5px 10px', border: '1.5px solid #FED7AA',
                  borderRadius: '14px', fontSize: '10px', fontWeight: '600',
                  color: '#ea580c', whiteSpace: 'nowrap', cursor: 'pointer',
                  backgroundColor: '#fff7ed', flexShrink: 0
                }}>
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{
            padding: '10px 12px', backgroundColor: '#fff',
            borderTop: '1px solid #f3f4f6',
            display: 'flex', gap: '8px', alignItems: 'center'
          }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder={currentLang.placeholder}
              style={{
                flex: 1, backgroundColor: '#f9fafb',
                border: '1px solid #e5e7eb', borderRadius: '20px',
                padding: '8px 12px', fontSize: '11px',
                fontFamily: 'sans-serif', outline: 'none'
              }}
            />
            <button
              onClick={() => sendMessage()}
              style={{
                width: '32px', height: '32px', backgroundColor: '#F97316',
                border: 'none', borderRadius: '50%', cursor: 'pointer',
                color: '#fff', fontSize: '14px', display: 'flex',
                alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}
            >→</button>
          </div>
        </div>
      )}

      {/* FAB Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed', bottom: '24px', right: '24px',
          width: '52px', height: '52px', backgroundColor: '#F97316',
          border: 'none', borderRadius: '50%', cursor: 'pointer',
          fontSize: '24px', display: 'flex', alignItems: 'center',
          justifyContent: 'center', zIndex: 1000,
          boxShadow: '0 4px 16px rgba(249,115,22,0.4)',
          transition: 'transform 0.2s'
        }}
      >
        {isOpen ? '✕' : '💬'}
      </button>
    </>
  )
}