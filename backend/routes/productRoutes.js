const express = require("express");
const Product = require("../models/Product");
const { protect, admin } = require("../middleware/authMiddleware");

const router = express.Router();

// ======================
// CREATE PRODUCT
// ======================
router.post("/", protect, admin, async (req, res) => {
    try {
        const product = new Product({
            ...req.body,
            user: req.user._id,
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
    }
});

// ======================
// UPDATE PRODUCT
// ======================
router.put("/:id", protect, admin, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            Object.assign(product, req.body);
            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: "Product not found" });
        }
    } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
    }
});

// ======================
// DELETE PRODUCT
// ======================
router.delete("/:id", protect, admin, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            await product.deleteOne();
            res.json({ message: "Product removed" });
        } else {
            res.status(404).json({ message: "Product not found" });
        }
    } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
    }
});

// ======================
// GET ALL PRODUCTS (WITH FILTER + SORT)
// ======================
router.get("/", async (req, res) => {
    try {
        const {
            collection, size, color, gender,
            minPrice, maxPrice, sortBy,
            search, category, material,
            brand, limit
        } = req.query;

        let query = {};

        if (collection && collection.toLowerCase() !== "all") {
            query.collections = collection;
        }

        if (category && category.toLowerCase() !== "all") {
            query.category = category;
        }

        if (material) {
            query.material = { $in: material.split(",") };
        }

        if (brand) {
            query.brands = { $in: brand.split(",") };
        }

        if (size) {
            query.sizes = { $in: size.split(",") };
        }

        if (color) {
            query.colors = { $in: [color] };
        }

        if (gender) {
            query.gender = gender;
        }

        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        let sort = {};
        if (sortBy) {
            switch (sortBy) {
                case "priceAsc":
                    sort = { price: 1 };
                    break;
                case "priceDesc":
                    sort = { price: -1 };
                    break;
                case "popularity":
                    sort = { rating: -1 };
                    break;
            }
        }

        const products = await Product
            .find(query)
            .sort(sort)
            .limit(Number(limit) || 0);

        res.json(products);

    } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
    }
});

// ======================
// BEST SELLER
// ======================
router.get("/best-seller", async (req, res) => {
    try {
        const bestSeller = await Product.findOne().sort({ rating: -1 });

        if (bestSeller) {
            res.json(bestSeller);
        } else {
            res.status(404).json({ message: "No best seller found" });
        }

    } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
    }
});

// ======================
// NEW ARRIVALS
// ======================
router.get("/new-arrivals", async (req, res) => {
    try {
        const newArrivals = await Product
            .find()
            .sort({ createdAt: -1 })
            .limit(8);

        res.json(newArrivals);

    } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
    }
});

// ======================
// SIMILAR PRODUCTS
// ======================
router.get("/similar/:id", async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        const similarProducts = await Product.find({
            _id: { $ne: req.params.id },
            gender: product.gender,
            category: product.category,
        }).limit(5);

        res.json(similarProducts);

    } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
    }
});

// ======================
// GET PRODUCT BY ID (ALWAYS LAST)
// ======================
router.get("/:id", async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: "Product not found" });
        }

    } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
    }
});

module.exports = router;