import Notification from "../models/Notification.js";
export async function list(req,res){res.json({notifications:await Notification.find({user:req.user.id}).sort({createdAt:-1}).limit(50)});}
export async function markRead(req,res){
 const n=await Notification.findOneAndUpdate({_id:req.params.id,user:req.user.id},{read:true},{new:true});
 if(!n)return res.status(404).json({message:"Notification not found"});res.json({notification:n});
}
