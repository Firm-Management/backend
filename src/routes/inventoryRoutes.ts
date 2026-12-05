import express from "express";
import authenticate from "../middleware/authenticate";
import { items_old as items } from "../json/ratelist";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();

// In-memory inventory
// items may not have an 'id' property in their type, so use a loose any[] type
let inventory: any[] = [...items];

// ✅ Get all items
router.get("/", authenticate, (req, res) => {
  res.json({
    data: inventory,
    message: "Inventory fetched successfully.",
  });
});

// ✅ Get single item
router.get("/:id", authenticate, (req, res) => {
  const item = inventory.find(
    (i) =>
      i.id === req.params.id ||
      i.articleNo === req.params.id
  );

  if (!item) {
    res.status(404).json({
      message: "Item not found",
    });
    return;
  }

  res.json(item);
});

// ✅ Add item
router.post("/", authenticate, (req, res) => {
  const newItem = {
    ...req.body,
    id: uuidv4(),
  };

  inventory.push(newItem);

  res.status(201).json(newItem);
});

// ✅ Update item
router.put("/:id", authenticate, (req, res) => {
  const index = inventory.findIndex(
    (i) =>
      i.id === req.params.id ||
      i.articleNo === req.params.id
  );

  if (index === -1) {
    res.status(404).json({
      message: "Item not found",
    });
    return;
  }

  inventory[index] = {
    ...inventory[index],
    ...req.body,
  };

  res.json(inventory[index]);
});

// ✅ Delete item
router.delete("/:id", authenticate, (req, res) => {
  const index = inventory.findIndex(
    (i) =>
      i.id === req.params.id ||
      i.articleNo === req.params.id
  );

  if (index === -1) {
    res.status(404).json({
      message: "Item not found",
    });
    return;
  }

  inventory.splice(index, 1);

  res.status(204).send();
});

export default router;