import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect("mongodb://yashsinghkhanpur7_db_user:JkgjuJSVHc8otTvc@ac-un5neub-shard-00-00.rfntwxv.mongodb.net:27017,ac-un5neub-shard-00-01.rfntwxv.mongodb.net:27017,ac-un5neub-shard-00-02.rfntwxv.mongodb.net:27017/?ssl=true&replicaSet=atlas-iwqrxy-shard-0&authSource=admin&appName=Cluster0");
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1); // Exit process with failure
  } 

};

export default connectDB;