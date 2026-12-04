import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import Otp from '@/lib/models/Otp'
import { ObjectId } from 'mongodb'

function phoneVariants(phone: string): string[] {
  const d = phone.replace(/\D/g, '')
  return [phone, d, `0${d.slice(-9)}`, `94${d.slice(-9)}`, `+94${d.slice(-9)}`]
}

export async function POST(req: NextRequest) {
  try {
    const { phone, otp } = await req.json()
    if (!phone || !otp) return NextResponse.json({ valid: false, error: 'Phone and OTP required' }, { status: 400 })

    const conn = await connectDB()

    // Verify OTP
    const record = await Otp.findOne({ phone, used: false, expiresAt: { $gt: new Date() } })
      .sort({ createdAt: -1 })

    if (!record || record.otp !== String(otp).trim()) {
      return NextResponse.json({ valid: false, error: 'Invalid or expired OTP.' })
    }

    // Mark used
    record.used = true
    await record.save()

    // Find customer and their sales
    const db = conn.connection.db!
    const variants = phoneVariants(phone)
    const customer = await db.collection('customers').findOne({
      $or: variants.flatMap(v => [{ phone: v }, { mobile: v }]),
    })

    if (!customer) {
      return NextResponse.json({ valid: true, sales: [] })
    }

    // Fetch recent sales with product info
    const sales = await db.collection('sales').aggregate([
      { $match: { customer: customer._id } },
      {
        $lookup: {
          from: 'products',
          localField: 'product',
          foreignField: '_id',
          as: 'productData',
        },
      },
      { $unwind: { path: '$productData', preserveNullAndEmptyArrays: true } },
      { $sort: { saleDate: -1 } },
      { $limit: 20 },
      {
        $project: {
          _id: 1,
          saleDate: 1,
          finalPrice: 1,
          originalPrice: 1,
          planLabel: 1,
          costPrice: 1,
          expiryDate: 1,
          isPaid: 1,
          'productData.name': 1,
          'productData.cost': 1,
          'productData.variations': 1,
        },
      },
    ]).toArray()

    return NextResponse.json({ valid: true, sales })
  } catch (err) {
    console.error('verify-otp error:', err)
    return NextResponse.json({ valid: false, error: 'Server error' }, { status: 500 })
  }
}
