
import mongoose from "mongoose";

const schema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  fitnessClass: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "FitnessClass",
    required: true
  },
  trainer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Trainer",
    required: true
  },
  status: {
    type: String,
    enum: ["confirmed", "cancelled", "completed"],
    default: "confirmed"
  },
  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "failed", "refunded"],
    default: "pending"
  },
  paymentMethod: {
    type: String,
    default: "pay_later"
  },
  amount: Number,
  notes: String,
  rescheduleHistory: [
    {
      oldDate: Date,
      newDate: Date,
      changedAt: {
        type: Date,
        default: Date.now
      }
    }
  ]
}, { timestamps: true });

// Prevent duplicate active bookings while allowing rebooking after cancellation.
schema.index(
  { user: 1, fitnessClass: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "confirmed" }
  }
);

export default mongoose.model("Booking", schema);
