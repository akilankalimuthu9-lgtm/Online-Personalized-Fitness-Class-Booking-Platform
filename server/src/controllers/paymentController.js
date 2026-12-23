import crypto from "crypto";
import Razorpay from "razorpay";
import Booking from "../models/Booking.js";
export async function createOrder(req,res){
 const booking=await Booking.findOne({_id:req.body.bookingId,user:req.user.id});
 if(!booking)return res.status(404).json({message:"Booking not found"});
 if(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET)return res.status(503).json({message:"Online payment is not configured. Use Pay later for testing."});
 const razorpay=new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET});
 const order=await razorpay.orders.create({amount:Math.round(booking.amount*100),currency:"INR",receipt:String(booking.id)});
 res.json({order,keyId:process.env.RAZORPAY_KEY_ID});
}
export async function verifyPayment(req,res){
 const {bookingId,razorpay_order_id,razorpay_payment_id,razorpay_signature}=req.body;
 const expected=crypto.createHmac("sha256",process.env.RAZORPAY_KEY_SECRET||"").update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
 if(!process.env.RAZORPAY_KEY_SECRET||expected!==razorpay_signature)return res.status(400).json({message:"Payment signature verification failed"});
 const booking=await Booking.findOneAndUpdate({_id:bookingId,user:req.user.id},{paymentStatus:"paid",paymentMethod:"razorpay"},{new:true});
 res.json({booking,message:"Payment verified"});
}
