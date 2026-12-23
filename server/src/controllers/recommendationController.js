import FitnessClass from "../models/FitnessClass.js";
import Booking from "../models/Booking.js";
export async function recommendations(req,res){
 const past=await Booking.find({user:req.user.id}).populate("fitnessClass","type");
 const seen=new Set(past.map(b=>b.fitnessClass?.type).filter(Boolean));
 const preferred=req.user.preferredTypes||[];
 const types=[...new Set([...preferred,...seen])];
 const q={isActive:true,date:{$gt:new Date()}};
 if(types.length)q.type={$in:types};
 const classes=await FitnessClass.find(q).populate({path:"trainer",populate:{path:"user",select:"name"}}).sort({date:1}).limit(8);
 res.json({recommendations:classes,reason:types.length?"Based on your preferences and booking history":"Popular upcoming classes"});
}
