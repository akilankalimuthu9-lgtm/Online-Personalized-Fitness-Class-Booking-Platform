import mongoose from "mongoose";
const schema = new mongoose.Schema({
 user:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
 trainer:{type:mongoose.Schema.Types.ObjectId,ref:"Trainer",required:true},
 fitnessClass:{type:mongoose.Schema.Types.ObjectId,ref:"FitnessClass"},
 booking:{type:mongoose.Schema.Types.ObjectId,ref:"Booking"},
 rating:{type:Number,required:true,min:1,max:5}, comment:{type:String,required:true},
 trainerResponse:String
},{timestamps:true});
schema.index({user:1,booking:1},{unique:true,sparse:true});
export default mongoose.model("Review",schema);
