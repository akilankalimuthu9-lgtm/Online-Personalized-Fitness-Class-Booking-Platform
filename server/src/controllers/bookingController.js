
import Booking from "../models/Booking.js";
import FitnessClass from "../models/FitnessClass.js";
import { notify } from "../utils/notify.js";

// Convert class date + start time into India Standard Time
function getClassStartDateTime(cls) {
  const date = new Date(cls.date).toISOString().slice(0, 10);
  const time = cls.startTime || "00:00";

  return new Date(`${date}T${time}:00+05:30`);
}

// Check whether the class has started
function hasClassStarted(cls) {
  return getClassStartDateTime(cls) <= new Date();
}

// Create a new booking
export async function create(req, res) {
  try {
    const {
      classId,
      paymentMethod = "pay_later",
      notes = ""
    } = req.body;

    if (!classId) {
      return res.status(400).json({
        message: "Class ID is required"
      });
    }

    const cls = await FitnessClass.findById(classId);

    if (!cls || !cls.isActive) {
      return res.status(404).json({
        message: "Class is unavailable"
      });
    }

    // Check both date and start time
    if (hasClassStarted(cls)) {
      return res.status(400).json({
        message: "This class has already started"
      });
    }

    // Count only confirmed bookings
    const count = await Booking.countDocuments({
      fitnessClass: cls.id,
      status: "confirmed"
    });

    if (count >= cls.capacity) {
      return res.status(409).json({
        message: "This class is full"
      });
    }

    const booking = await Booking.create({
      user: req.user.id,
      fitnessClass: cls.id,
      trainer: cls.trainer,
      amount: cls.price,
      paymentMethod,
      notes,
      paymentStatus: "pending"
    });

    await notify(
      req.user.id,
      "Booking confirmed",
      `Your booking for ${cls.title} is confirmed.`
    );

    return res.status(201).json({
      booking: await booking.populate([
        { path: "fitnessClass" },
        {
          path: "trainer",
          populate: {
            path: "user",
            select: "name"
          }
        }
      ])
    });

  } catch (error) {
    console.error("BOOKING CREATE ERROR:", error);
    console.error("MongoDB error code:", error.code);
    console.error("MongoDB error message:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already booked this class"
      });
    }

    return res.status(500).json({
      message: "Booking failed. Please try again."
    });
  }
}

// Get member bookings
export async function mine(req, res) {
  const bookings = await Booking.find({
    user: req.user.id
  })
    .populate("fitnessClass")
    .populate({
      path: "trainer",
      populate: {
        path: "user",
        select: "name"
      }
    })
    .sort({ createdAt: -1 });

  res.json({ bookings });
}

// Get trainer bookings
export async function trainerBookings(req, res) {
  const rows = await Booking.find({
    trainer: req.params.trainerId
  })
    .populate("user", "name email")
    .populate("fitnessClass")
    .sort({ createdAt: -1 });

  res.json({ bookings: rows });
}

// Cancel booking
export async function cancel(req, res) {
  const b = await Booking.findById(req.params.id)
    .populate("fitnessClass");

  if (!b) {
    return res.status(404).json({
      message: "Booking not found"
    });
  }

  if (
    String(b.user) !== String(req.user.id) &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      message: "Not your booking"
    });
  }

  if (b.status !== "confirmed") {
    return res.status(400).json({
      message: "Booking is not active"
    });
  }

  if (hasClassStarted(b.fitnessClass)) {
    return res.status(400).json({
      message: "Past or started bookings cannot be cancelled"
    });
  }

  b.status = "cancelled";
  await b.save();

  await notify(
    b.user,
    "Booking cancelled",
    `Your booking for ${b.fitnessClass.title} was cancelled.`
  );

  return res.json({
    booking: b,
    message: "Booking cancelled"
  });
}

// Reschedule booking
export async function reschedule(req, res) {
  try {
    const b = await Booking.findById(req.params.id)
      .populate("fitnessClass");

    if (!b) {
      return res.status(404).json({
        message: "Booking not found"
      });
    }

    if (String(b.user) !== String(req.user.id)) {
      return res.status(403).json({
        message: "Not your booking"
      });
    }

    if (b.status !== "confirmed") {
      return res.status(400).json({
        message: "Only active bookings can be rescheduled"
      });
    }

    const target = await FitnessClass.findById(req.body.classId);

    if (!target || !target.isActive || hasClassStarted(target)) {
      return res.status(400).json({
        message: "Choose a future available class"
      });
    }

    const count = await Booking.countDocuments({
      fitnessClass: target.id,
      status: "confirmed"
    });

    if (count >= target.capacity) {
      return res.status(409).json({
        message: "Selected class is full"
      });
    }

    const oldDate = b.fitnessClass.date;

    b.rescheduleHistory.push({
      oldDate,
      newDate: target.date
    });

    b.fitnessClass = target.id;
    b.trainer = target.trainer;
    b.amount = target.price;

    await b.save();

    await notify(
      b.user,
      "Booking rescheduled",
      `Your booking is now for ${target.title}.`
    );

    return res.json({
      booking: b,
      message: "Booking rescheduled"
    });

  } catch (error) {
    console.error("BOOKING RESCHEDULE ERROR:", error);

    return res.status(500).json({
      message: "Rescheduling failed. Please try again."
    });
  }
}
