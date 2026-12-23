import mongoose from "mongoose";
const schema = new mongoose.Schema({
 user:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true,unique:true},
 headline:{type:String,default:"Certified fitness trainer"}, bio:String, qualifications:[String],
 specialties:[String], experience:Number, photo:String, introVideo:String, introMessage:String,
 availability:[{day:String,start:String,end:String,capacity:{type:Number,default:10}}],
 rating:{type:Number,default:0}, reviewCount:{type:Number,default:0}
},{timestamps:true});
export default mongoose.model("Trainer",schema);
