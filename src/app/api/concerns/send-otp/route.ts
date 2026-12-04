import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import Otp from '@/lib/models/Otp'
import { sendWhatsAppMessage } from '@/lib/whatsapp'

export async function POST(req: NextRequest) {
  try {
    const { phone } = await req.json()
    if (!phone) return NextResponse.json({ error: 'Phone required' }, { status: 400 })

    await connectDB()

    // Rate limit: one OTP per 60 seconds
    const recent = await Otp.findOne({ phone, used: false }).sort({ createdAt: -1 })
    if (recent) {
      const age = Date.now() - new Date(recent.createdAt).getTime()
      if (age < 60_000) {
        return NextResponse.json(
          { error: `Please wait ${Math.ceil((60_000 - age) / 1000)}s before requesting another OTP.` },
          { status: 429 }
        )
      }
    }

    // Delete old OTPs for this phone
    await Otp.deleteMany({ phone })

    // Generate 6-digit OTP
    const otp = String(Math.floor(100000 + Math.random() * 900000))
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes

    await Otp.create({ phone, otp, expiresAt })

    const result = await sendWhatsAppMessage(
      phone,
      `🔐 *Webcodoo Verification*\n\nYour OTP for concern submission is: *${otp}*\n\nThis code expires in 5 minutes. Do not share it with anyone.`
    )

    if (!result.success) {
      return NextResponse.json({ error: 'Failed to send OTP. Please check your WhatsApp number.' }, { status: 500 })
    }

    return NextResponse.json({ sent: true })
  } catch (err) {
    console.error('send-otp error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
