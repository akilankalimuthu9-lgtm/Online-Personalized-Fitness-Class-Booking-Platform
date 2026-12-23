import Trainer from "../models/Trainer.js";
import User from "../models/User.js";
export async function list(req,res){
 const trainers=await Trainer.find().populate("user","name email").sort({rating:-1});
 res.json({trainers});
}
export async function getMine(req,res){
 let trainer=await Trainer.findOne({user:req.user.id}).populate("user","name email");
 if(!trainer) trainer=await Trainer.create({user:req.user.id});
 res.json({trainer});
}
export async function upsertMine(req,res){
 if(req.user.role!=="trainer"&&req.user.role!=="admin") return res.status(403).json({message:"Trainer account required"});
 const fields=["headline","bio","qualifications","specialties","experience","photo","introVideo","introMessage","availability"];
 const update={}; fields.forEach(k=>{if(req.body[k]!==undefined)update[k]=req.body[k]});
 const trainer=await Trainer.findOneAndUpdate({user:req.user.id},{$set:{user:req.user.id,...update}},{new:true,upsert:true,runValidators:true}).populate("user","name");
 res.json({trainer});
}
