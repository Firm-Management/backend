import express from "express";
import authenticate from "../middleware/authenticate";
import Inventory from "../models/Inventory";
import { items } from "../json/ratelist";
const { v4: uuidv4 } = require("uuid");

const router = express.Router();

// ✅ Get all inventory items for logged-in user
router.get("/", authenticate, async (req, res) => {
  try {
    const userId = req.body.userDetails.id;
    const items = await Inventory.find({ userId });
    res.json({ data: items, message: "Inventory fetched successfully." });
  } catch (error) {
    res.status(500).json({ message: "Error fetching inventory.", error });
  }
});

// ✅ Get single item by id
router.get("/:id", authenticate, async (req, res): Promise<any> => {
  try {
    const userId = req.body.userDetails.id;
    const item = await Inventory.findOne({ id: req.params.id, userId });
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: "Error fetching item.", error });
  }
});

// ✅ Add new inventory item
router.post("/", authenticate, async (req, res) => {
  try {
    const userId = req.body.userDetails.id;
    const newItem = new Inventory({
      ...req.body,
      userId,
      id: Date.now(), // simple unique ID
    });
    await newItem.save();
    res.status(201).json(newItem);
  } catch (error) {
    res.status(400).json({ message: "Error adding item", error });
  }
});

// ✅ Update item
router.put("/:id", authenticate, async (req, res): Promise<any> => {
  try {
    const userId = req.body.userDetails.id;
    const updated = await Inventory.findOneAndUpdate(
      { id: req.params.id, userId },
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Item not found" });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: "Error updating item", error });
  }
});

// ✅ Delete item
router.delete("/:id", authenticate, async (req, res): Promise<any> => {
  try {
    const userId = req.body.userDetails.id;
    const deleted = await Inventory.findOneAndDelete({
      id: req.params.id,
      userId,
    });
    if (!deleted) return res.status(404).json({ message: "Item not found" });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: "Error deleting item", error });
  }
});

async function insertInventoryFromJson(userId: string) {
  try {
    if (!items || !Array.isArray(items)) {
      throw new Error("Invalid JSON format: 'items' array missing.");
    }

    // ✅ Find existing articleNos for this user
    const existing = await Inventory.find({ userId }, "articleNo");
    const existingSet = new Set(existing.map((i) => i.articleNo));

    // ✅ Keep only new unique articles
    const newItems = items.filter((item) => !existingSet.has(item.articleNo));
    const bulkItems = newItems.map((item, index) => ({
      ...item,
      price: item?.price || 0,
      userId,
      id: uuidv4(),
    }));
    console.log({ bulkItems }, "bulkItems");

    if (bulkItems.length === 0) {
      console.log("⚠️ No new unique items to insert for this user.");
      return [];
    }

    const createdItems = await Inventory.insertMany(bulkItems);

    console.log(
      `✅ ${createdItems.length} unique items inserted successfully.`
    );
    return createdItems;
  } catch (error) {
    console.error("❌ Error inserting inventory from JSON:", error);
    throw error;
  }
}

// insertInventoryFromJson("d432b9eb-61fa-49ba-8f8c-cca308019684");

export default router;
