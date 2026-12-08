const express = require("express");
const MenuCategory = require("../models/MenuCategory");
const CoffeeItem = require("../models/CoffeeItem");
const { requireAdmin, requireAuth } = require("../middleware/requireAuth");

const router = express.Router();
const defaultCategories = ["Breakfast", "Lunch", "Dinner", "Desserts", "Drinks"];

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function validateCategoryName(value) {
  if (typeof value !== "string" || !value.trim()) {
    return "Category names are required.";
  }
  if (value.trim().toLowerCase() === "all") {
    return "“All” is reserved for the menu filter.";
  }
  if (value.trim().length > 60) {
    return "Category names must be 60 characters or fewer.";
  }
  return "";
}

function normalizeCategoryName(value) {
  return value.trim().toLowerCase();
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function listCategoryNames() {
  const categories = await MenuCategory.find().sort({ name: 1 }).select("name");
  return categories.map((category) => category.name);
}

async function upsertCategoryNames(names) {
  for (const name of names) {
    const trimmedName = name.trim();
    const normalizedName = normalizeCategoryName(trimmedName);
    await MenuCategory.updateOne(
      { normalizedName },
      { $setOnInsert: { name: trimmedName, normalizedName } },
      { upsert: true },
    );
  }
  return listCategoryNames();
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(await listCategoryNames());
  }),
);

router.post(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { name } = req.body ?? {};
    const validationError = validateCategoryName(name);
    if (validationError) return res.status(400).json({ message: validationError });

    const normalizedName = normalizeCategoryName(name);
    if (await MenuCategory.exists({ normalizedName })) {
      return res.status(409).json({ message: "That category already exists." });
    }

    try {
      await MenuCategory.create({ name: name.trim(), normalizedName });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ message: "That category already exists." });
      }
      throw error;
    }
    return res.status(201).json({ categories: await listCategoryNames() });
  }),
);

router.post(
  "/import-legacy",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { categories } = req.body ?? {};
    if (!Array.isArray(categories) || categories.length > 100) {
      return res.status(400).json({ message: "Provide up to 100 saved categories." });
    }

    const categoryNames = [];
    for (const category of categories) {
      const validationError = validateCategoryName(category);
      if (validationError) return res.status(400).json({ message: validationError });
      if (!categoryNames.some((name) => normalizeCategoryName(name) === normalizeCategoryName(category))) {
        categoryNames.push(category.trim());
      }
    }

    return res.json({ categories: await upsertCategoryNames(categoryNames) });
  }),
);

router.put(
  "/rename",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { currentName, newName } = req.body ?? {};
    const currentNameError = validateCategoryName(currentName);
    const newNameError = validateCategoryName(newName);
    if (currentNameError || newNameError) {
      return res.status(400).json({ message: currentNameError || newNameError });
    }

    const current = currentName.trim();
    const next = newName.trim();
    if (current === next) {
      return res.status(400).json({ message: "Choose a different category name." });
    }

    const category = await MenuCategory.findOne({ normalizedName: normalizeCategoryName(current) });
    if (!category) return res.status(404).json({ message: "Menu category not found." });

    const nextNormalizedName = normalizeCategoryName(next);
    if (await MenuCategory.exists({ normalizedName: nextNormalizedName, _id: { $ne: category._id } })) {
      return res.status(409).json({ message: "That category already exists." });
    }

    const previousName = category.name;
    const previousPattern = `^${escapeRegex(previousName)}$`;
    const nextPattern = `^${escapeRegex(next)}$`;
    const conflictingItem = await CoffeeItem.exists({
      category: { $regex: nextPattern, $options: "i" },
      $nor: [{ category: { $regex: previousPattern, $options: "i" } }],
    });
    if (conflictingItem) {
      return res.status(409).json({ message: "A menu item already uses that category name." });
    }

    category.name = next;
    category.normalizedName = nextNormalizedName;
    try {
      await category.save();
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ message: "That category already exists." });
      }
      throw error;
    }

    let result;
    try {
      result = await CoffeeItem.updateMany(
        { category: { $regex: previousPattern, $options: "i" } },
        { $set: { category: next } },
      );
    } catch (error) {
      category.name = previousName;
      category.normalizedName = normalizeCategoryName(previousName);
      try {
        await category.save();
      } catch (rollbackError) {
        console.error("Unable to roll back category after menu item rename failed:", rollbackError);
      }
      throw error;
    }

    return res.json({ updatedItems: result.modifiedCount, categories: await listCategoryNames() });
  }),
);

router.delete(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { category: categoryName } = req.body ?? {};
    const validationError = validateCategoryName(categoryName);
    if (validationError) return res.status(400).json({ message: validationError });

    const normalizedName = normalizeCategoryName(categoryName);
    const category = await MenuCategory.findOne({ normalizedName });
    if (!category) return res.status(404).json({ message: "Menu category not found." });

    if (await CoffeeItem.exists({ category: { $regex: `^${escapeRegex(category.name)}$`, $options: "i" } })) {
      return res.status(409).json({ message: "Move all menu items out of this category before deleting it." });
    }

    await category.deleteOne();
    return res.json({ deleted: true, categories: await listCategoryNames() });
  }),
);

module.exports = { router, defaultCategories, upsertCategoryNames };
