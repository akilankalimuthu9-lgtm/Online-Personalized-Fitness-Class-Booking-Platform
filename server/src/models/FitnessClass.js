import mongoose from "mongoose";
const schema = new mongoose.Schema({
 title:{type:String,required:true,trim:true}, description:{type:String,required:true},
 type:{type:String,enum:["Yoga","Strength","Cardio","Zumba","Pilates","HIIT","Other"],required:true},
 trainer:{type:mongoose.Schema.Types.ObjectId,ref:"Trainer",required:true},
 duration:{type:Number,required:true,min:10}, price:{type:Number,required:true,min:0},
 date:{type:Date,required:true}, startTime:{type:String,required:true}, endTime:String,
 capacity:{type:Number,default:10,min:1}, level:{type:String,enum:["Beginner","Intermediate","Advanced"],default:"All levels"},
 image:String, isActive:{type:Boolean,default:true}
},{timestamps:true});
schema.index({date:1,type:1,isActive:1});
export default mongoose.model("FitnessClass",schema);
