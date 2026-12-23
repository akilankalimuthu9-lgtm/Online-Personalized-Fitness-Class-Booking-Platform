import Notification from "../models/Notification.js";
export async function notify(user,title,message,type="booking"){
  try { await Notification.create({user,title,message,type}); } catch(e){ console.error("Notification:",e.message); }
}
