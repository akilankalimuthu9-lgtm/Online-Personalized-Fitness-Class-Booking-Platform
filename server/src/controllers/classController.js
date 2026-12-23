import FitnessClass from "../models/FitnessClass.js";
import Trainer from "../models/Trainer.js";
import Booking from "../models/Booking.js";
export async function list(req,res){
 const {type,level,date,duration,search}=req.query; const q={isActive:true};
 if(type)q.type=type;if(level)q.level=level;if(date)q.date={$gte:new Date(date),$lt:new Date(new Date(date).getTime()+86400000)};
 if(duration)q.duration=Number(duration);if(search)q.title={$regex:search,$options:"i"};
 const classes=await FitnessClass.find(q).populate({path:"trainer",populate:{path:"user",select:"name"}}).sort({date:1});
 const ids=classes.map(c=>c.id);
 const counts=await Booking.aggregate([{$match:{fitnessClass:{$in:classes.map(c=>c._id)},status:"confirmed"}},{$group:{_id:"$fitnessClass",count:{$sum:1}}}]);
 const map=new Map(counts.map(x=>[String(x._id),x.count]));
 res.json({classes:classes.map(c=>({...c.toObject(),bookedCount:map.get(c.id)||0,spotsLeft:Math.max(0,c.capacity-(map.get(c.id)||0))}))});
}
export async function create(req,res){
 const trainer=await Trainer.findOne({user:req.user.id});
 if(!trainer)return res.status(400).json({message:"Complete your trainer profile first"});
 const item=await FitnessClass.create({...req.body,trainer:trainer.id});
 res.status(201).json({fitnessClass:item});
}
export async function update(req,res){
 const item=await FitnessClass.findById(req.params.id).populate("trainer");
 if(!item)return res.status(404).json({message:"Class not found"});
 if(String(item.trainer.user)!==String(req.user.id)&&req.user.role!=="admin")return res.status(403).json({message:"Not your class"});
 Object.assign(item,req.body);await item.save();res.json({fitnessClass:item});
}
export async function remove(req,res){
 const item=await FitnessClass.findById(req.params.id).populate("trainer");
 if(!item)return res.status(404).json({message:"Class not found"});
 if(String(item.trainer.user)!==String(req.user.id)&&req.user.role!=="admin")return res.status(403).json({message:"Not your class"});
 item.isActive=false;await item.save();res.json({message:"Class removed"});
}
