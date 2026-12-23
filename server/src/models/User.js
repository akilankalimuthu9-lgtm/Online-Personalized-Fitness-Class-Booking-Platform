import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true}, email:{type:String,required:true,unique:true,lowercase:true,trim:true},
  password:{type:String,required:true,select:false}, role:{type:String,enum:["user","trainer","admin"],default:"user"},
  fitnessGoal:{type:String,default:"General fitness"}, preferredTypes:[String], phone:String, avatar:String
},{timestamps:true});
export default mongoose.model("User",userSchema);
