'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'

function normalizePhone(raw: string): string {
  const d = raw.trim().replace(/\D/g, '')
  if (raw.trim().startsWith('+')) return raw.trim().replace(/[^\d+]/g, '')
  if (d.startsWith('94') && d.length === 11) return `+${d}`
  if (d.startsWith('0') && d.length === 10) return `+94${d.slice(1)}`
  if (d.length === 9) return `+94${d}`
  return d ? `+${d}` : raw.trim()
}

export default function ConcernsPage() {
  const [phone, setPhone] = useState('')
  const [lookupState, setLookupState] = useState<'idle' | 'loading' | 'found' | 'not_found'>('idle')
  const [customerName, setCustomerName] = useState('')
  const [form, setForm] = useState({
    productName: '',
    boughtDate: '',
    paidAmount: '',
    whatsapp: '',
    issue: '',
  })
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handlePhoneLookup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!phone.trim()) return
    setLookupState('loading')
    try {
      const normalized = normalizePhone(phone)
      const res = await fetch(`/api/customers/lookup?phone=${encodeURIComponent(normalized)}`)
      const data = await res.json()
      if (data.found && data.name) {
        setCustomerName(data.name)
        setLookupState('found')
      } else {
        setLookupState('not_found')
      }
      setForm(f => ({ ...f, whatsapp: normalizePhone(phone) }))
    } catch {
      setLookupState('not_found')
      setForm(f => ({ ...f, whatsapp: normalizePhone(phone) }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.productName || !form.boughtDate || !form.paidAmount || !form.whatsapp || !form.issue) {
      setError('Please fill in all fields.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/concerns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, paidAmount: parseFloat(form.paidAmount) }),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || 'Failed to submit')
      }
      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const showForm = lookupState === 'found' || lookupState === 'not_found'

  const inputClass = `w-full rounded-xl px-4 py-3 text-sm outline-none transition-all`
  const inputStyle = {
    background: 'var(--bg-input)',
    border: '1px solid var(--border)',
    color: 'var(--text-primary)',
  }
  const inputFocusStyle = { borderColor: 'rgba(124,58,237,0.5)', boxShadow: '0 0 0 3px rgba(124,58,237,0.08)' }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--bg-base)' }}>
        <div className="max-w-md w-full text-center">
          <div className="rounded-2xl p-8" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)' }}>
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: '#22c55e' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Report Submitted!</h2>
            <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--text-secondary)' }}>
              Thank you for reaching out. Our team will review your concern and contact you on WhatsApp as soon as possible.
            </p>
            <Link href="/" className="text-sm transition-colors inline-flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 py-10" style={{ background: 'var(--bg-base)' }}>
      {/* Glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-full blur-[120px] pointer-events-none opacity-60" style={{ background: 'var(--glow-1)' }} />

      <div className="relative z-10 max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-6">
            <Image src="/logo.png" alt="Webcodoo" width={140} height={48} className="h-12 w-auto object-contain" priority />
          </Link>
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-4" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: '#f97316' }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span className="text-sm font-medium" style={{ color: '#f97316' }}>Reports &amp; Concerns</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Having an issue?</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Tell us what went wrong and we&apos;ll get back to you on WhatsApp within 24 hours.
          </p>
        </div>

        {/* Step 1: Phone Lookup */}
        <div className="rounded-2xl p-6 mb-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
          <p className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Step 1 — Verify your mobile number</p>
          <form onSubmit={handlePhoneLookup} className="flex gap-2">
            <input
              type="tel"
              placeholder="e.g. 077 123 4567 or +94771234567"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              disabled={lookupState === 'found' || lookupState === 'not_found'}
              className={inputClass}
              style={{ ...inputStyle, opacity: (lookupState === 'found' || lookupState === 'not_found') ? 0.6 : 1 }}
              onFocus={e => Object.assign(e.target.style, inputFocusStyle)}
              onBlur={e => Object.assign(e.target.style, { borderColor: 'var(--border)', boxShadow: 'none' })}
            />
            {lookupState === 'idle' || lookupState === 'loading' ? (
              <button
                type="submit"
                disabled={lookupState === 'loading' || !phone.trim()}
                className="flex-shrink-0 px-5 py-3 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#6366f1)' }}
              >
                {lookupState === 'loading' ? (
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : 'Check'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { setLookupState('idle'); setPhone(''); setCustomerName(''); setForm(f => ({ ...f, whatsapp: '' })) }}
                className="flex-shrink-0 px-4 py-3 rounded-xl text-sm font-semibold transition-all"
                style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
              >
                Reset
              </button>
            )}
          </form>

          {lookupState === 'found' && (
            <div className="mt-3 flex items-center gap-2.5 rounded-xl px-4 py-2.5" style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: '#22c55e' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <p className="text-sm" style={{ color: '#22c55e' }}>Customer found: <span className="font-semibold">{customerName}</span></p>
            </div>
          )}
          {lookupState === 'not_found' && (
            <div className="mt-3 flex items-center gap-2.5 rounded-xl px-4 py-2.5" style={{ background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.2)' }}>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: '#eab308' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
              <p className="text-sm" style={{ color: '#eab308' }}>Number not in our system — you can still submit your concern.</p>
            </div>
          )}
        </div>

        {/* Step 2: Concern Form */}
        {showForm && (
          <div className="rounded-2xl p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
            <p className="text-sm font-semibold mb-5" style={{ color: 'var(--text-primary)' }}>Step 2 — Describe your concern</p>
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Product Name */}
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Product / Subscription Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. ChatGPT Plus, Grammarly Premium…"
                  value={form.productName}
                  onChange={e => setForm({ ...form, productName: e.target.value })}
                  className={inputClass}
                  style={inputStyle}
                  onFocus={e => Object.assign(e.target.style, inputFocusStyle)}
                  onBlur={e => Object.assign(e.target.style, { borderColor: 'var(--border)', boxShadow: 'none' })}
                />
              </div>

              {/* Bought Date + Amount row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Date of Purchase <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="date"
                    value={form.boughtDate}
                    onChange={e => setForm({ ...form, boughtDate: e.target.value })}
                    className={inputClass}
                    style={{ ...inputStyle, colorScheme: 'auto' }}
                    onFocus={e => Object.assign(e.target.style, { ...inputFocusStyle, colorScheme: 'auto' })}
                    onBlur={e => Object.assign(e.target.style, { borderColor: 'var(--border)', boxShadow: 'none', colorScheme: 'auto' })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Amount Paid <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Rs.</span>
                    <input
                      type="number"
                      placeholder="0"
                      min="0"
                      value={form.paidAmount}
                      onChange={e => setForm({ ...form, paidAmount: e.target.value })}
                      className={inputClass}
                      style={{ ...inputStyle, paddingLeft: '2.75rem' }}
                      onFocus={e => Object.assign(e.target.style, { ...inputFocusStyle, paddingLeft: '2.75rem' })}
                      onBlur={e => Object.assign(e.target.style, { borderColor: 'var(--border)', boxShadow: 'none', paddingLeft: '2.75rem' })}
                    />
                  </div>
                </div>
              </div>

              {/* WhatsApp */}
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  WhatsApp Number <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" style={{ fill: 'var(--text-muted)' }}>
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                  </div>
                  <input
                    type="tel"
                    placeholder="e.g. +94 77 123 4567"
                    value={form.whatsapp}
                    onChange={e => setForm({ ...form, whatsapp: e.target.value })}
                    className={inputClass}
                    style={{ ...inputStyle, paddingLeft: '2.5rem' }}
                    onFocus={e => Object.assign(e.target.style, { ...inputFocusStyle, paddingLeft: '2.5rem' })}
                    onBlur={e => Object.assign(e.target.style, { borderColor: 'var(--border)', boxShadow: 'none', paddingLeft: '2.5rem' })}
                  />
                </div>
              </div>

              {/* Issue */}
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Describe Your Issue <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <textarea
                  rows={5}
                  placeholder="Please describe the issue in detail — what happened, when it started, any error messages you saw…"
                  value={form.issue}
                  onChange={e => setForm({ ...form, issue: e.target.value })}
                  className={`${inputClass} resize-none`}
                  style={inputStyle}
                  onFocus={e => Object.assign(e.target.style, inputFocusStyle)}
                  onBlur={e => Object.assign(e.target.style, { borderColor: 'var(--border)', boxShadow: 'none' })}
                />
              </div>

              {error && (
                <div className="flex items-start gap-2.5 rounded-xl px-4 py-3" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: '#ef4444' }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                  </svg>
                  <p className="text-sm" style={{ color: '#ef4444' }}>{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#6366f1)', boxShadow: '0 4px 16px rgba(124,58,237,0.3)' }}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Submitting…
                  </>
                ) : 'Submit Report'}
              </button>
            </form>
          </div>
        )}

        <p className="text-center text-xs mt-6" style={{ color: 'var(--text-muted)' }}>
          Webcodoo — your concern will be reviewed within 24 hours.
        </p>
      </div>
    </div>
  )
}
