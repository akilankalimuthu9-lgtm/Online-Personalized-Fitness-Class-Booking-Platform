import Review from "../models/Review.js";
import Booking from "../models/Booking.js";
import Trainer from "../models/Trainer.js";
export async function list(req,res){
 const reviews=await Review.find({trainer:req.params.trainerId}).populate("user","name").sort({createdAt:-1});
 res.json({reviews});
}
export async function create(req,res){
 const {bookingId,rating,comment}=req.body;
 const booking=await Booking.findOne({_id:bookingId,user:req.user.id,status:"completed"});
 if(!booking)return res.status(400).json({message:"Only completed bookings can be reviewed"});
 const review=await Review.create({user:req.user.id,trainer:booking.trainer,fitnessClass:booking.fitnessClass,booking:booking.id,rating,comment});
 const stats=await Review.aggregate([{$match:{trainer:booking.trainer}},{$group:{_id:null,avg:{$avg:"$rating"},count:{$sum:1}}}]);
 await Trainer.findByIdAndUpdate(booking.trainer,{rating:stats[0]?.avg||0,reviewCount:stats[0]?.count||0});
 res.status(201).json({review});
}
export async function respond(req,res){
 const review=await Review.findById(req.params.id).populate("trainer");
 if(!review)return res.status(404).json({message:"Review not found"});
 if(String(review.trainer.user)!==String(req.user.id))return res.status(403).json({message:"Not your review"});
 review.trainerResponse=req.body.response;await review.save();res.json({review});
}
