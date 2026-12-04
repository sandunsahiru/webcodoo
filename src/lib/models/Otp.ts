import mongoose, { Schema, Model } from 'mongoose'

interface IOtp {
  phone: string
  otp: string
  expiresAt: Date
  used: boolean
  createdAt: Date
}

const OtpSchema = new Schema<IOtp>({
  phone:     { type: String, required: true, index: true },
  otp:       { type: String, required: true },
  expiresAt: { type: Date,   required: true, expires: 0 },
  used:      { type: Boolean, default: false },
  createdAt: { type: Date,   default: Date.now },
})

const Otp: Model<IOtp> = mongoose.models.Otp || mongoose.model<IOtp>('Otp', OtpSchema)
export default Otp
