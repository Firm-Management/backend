import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema({
  id: { type: String, required: true },
  articleNo: { type: String, required: true },
  price: { type: Number, required: true },
  type: { type: String },
  userId: { type: String, required: true },
});

export default mongoose.model("Inventory", inventorySchema);
