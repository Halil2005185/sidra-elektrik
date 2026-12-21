import express from "express";
import axios from "axios";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import verifyAdmin from "../middleware/AdminVerify.js";
import verifyOrderOwner from "../middleware/verifyOrderOwner.js";
import { buildOrder, OrderError, withoutCost } from "../lib/orders.js";
import jwt from "jsonwebtoken"; // ✅
const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Sadece resim dosyaları kabul edilir"));
    }
  },
});

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const uploadToCloudinary = async (buffer, folder) => {
  configureCloudinary();

  const base64 = buffer.toString("base64");
  const dataUri = `data:image/jpeg;base64,${base64}`;
  const result = await cloudinary.uploader.upload(dataUri, {
    folder: folder || "products",
  });
  return result;
};

// upload
router.post(
  "/upload",
  verifyAdmin,
  upload.single("file"), // ✅ "file" not "files"
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Resim gönderilmedi" });
      }

      const result = await uploadToCloudinary(req.file.buffer, "products");
      res.json({
        url: result.secure_url,
        public_id: result.public_id,
      });
    } catch (err) {
      console.log("❌ UPLOAD ERROR:", err.message);
      res.status(500).json({ error: err.message });
    }
  },
);

// Products for the admin panel. These include the cost price, which the public
// Strapi API does not return.
router.get(["/products", "/products/:documentId"], verifyAdmin, async (req, res) => {
  const { documentId } = req.params;
  const path = documentId ? `/${encodeURIComponent(documentId)}` : "";
  const query = req.originalUrl.split("?")[1];

  try {
    const response = await axios.get(
      `${process.env.STRAPI_URL}/api/products${path}${query ? `?${query}` : ""}`,
      { headers: { Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}` } },
    );
    res.json(response.data);
  } catch (err) {
    console.log("❌ GET PRODUCTS ERROR:", err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: "Ürünler alınamadı" });
  }
});

//  products
router.post("/products", verifyAdmin, async (req, res) => {
  const STRAPI_URL = process.env.STRAPI_URL;
  const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;

  try {
    const {
      name,
      productCode,
      imageUrl,
      imagePublicId,
      isNew,
      categories,
      price,
      cost,
    } = req.body.data;

    if (!name) return res.status(400).json({ error: "Ürün adı zorunludur" });
    if (!productCode)
      return res.status(400).json({ error: "Ürün kodu zorunludur" });
    if (!imageUrl)
      return res.status(400).json({ error: "Ürün resmi zorunludur" });

    const response = await axios.post(
      `${STRAPI_URL}/api/products`,
      {
        data: {
          name,
          productCode,
          imageUrl,
          imagePublicId,
          isNew,
          category: categories ? { connect: [{ id: categories }] } : null,
          price,
          cost,
        },
      },
      {
        headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` },
      },
    );

    res.json(response.data);
  } catch (err) {
    console.log("❌ PRODUCTS ERROR:", err.response?.data || err.message);
    const publicId = req.body?.data?.imagePublicId; // ✅ من data
    if (publicId) {
      configureCloudinary();
      await cloudinary.uploader.destroy(publicId);
    }
    res.status(500).json({ error: err.response?.data || err.message });
  }
});
// products Edit
router.put("/products/:documentId", verifyAdmin, async (req, res) => {
  let newImagePublicId = null;
  let oldImagePublicId = null;

  try {
    const { documentId } = req.params;

    const oldProductRes = await axios.get(
      `${process.env.STRAPI_URL}/api/products/${documentId}?populate=*`,
      {
        headers: {
          Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
        },
      },
    );

    const oldProduct = oldProductRes.data?.data;
    oldImagePublicId = oldProduct?.imagePublicId || null;

    const {
      name,
      productCode,
      price,
      cost,
      imageUrl,
      imagePublicId,
      categories,
    } = req.body.data;

    // Only a newly uploaded image may be removed if the edit fails.
    if (imagePublicId && imagePublicId !== oldImagePublicId) {
      newImagePublicId = imagePublicId;
    }

    const response = await axios.put(
      `${process.env.STRAPI_URL}/api/products/${documentId}`,
      {
        data: {
          name,
          productCode,
          price,
          cost,
          imageUrl,
          imagePublicId,
          category: categories ? { connect: [{ id: categories }] } : null,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
        },
      },
    );

    // The product is saved at this point, so a cleanup error must not fail the request.
    if (oldImagePublicId && oldImagePublicId !== (imagePublicId || null)) {
      try {
        configureCloudinary();
        await cloudinary.uploader.destroy(oldImagePublicId);
      } catch (cloudErr) {
        console.log("Cloudinary cleanup error:", cloudErr.message);
      }
    }

    res.json(response.data);
  } catch (err) {
    if (newImagePublicId) {
      try {
        configureCloudinary();
        await cloudinary.uploader.destroy(newImagePublicId);
      } catch (cloudErr) {
        console.log("Cloudinary cleanup error:", cloudErr.message);
      }
    }

    console.log("Main error:", err.response?.data || err.message);
    res.status(500).json({ error: err.response?.data || err.message });
  }
});
// register
router.post("/auth/register", async (req, res) => {
  try {
    const { email, username, password } = req.body;
    const strapiRes = await axios.post(
      `${process.env.STRAPI_URL}/api/auth/local/register`,
      { email, username, password },
    );
    res.json(strapiRes.data);
  } catch (error) {
    console.log(error.response?.data);
    res.status(400).json(error.response?.data);
  }
});

// login
router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const strapiRes = await axios.post(
      `${process.env.STRAPI_URL}/api/auth/local`,
      { identifier: email, password },
    );
    res.json(strapiRes.data);
  } catch (err) {
    console.log(err.response?.data);
    res.status(400).json(err.response?.data);
  }
});
router.post("/login", async (req, res) => {
  try {

    const strapiRes = await axios.post(
      `${process.env.STRAPI_URL}/admin/login`,
      req.body,
    );


    if (!strapiRes.data?.data?.token) {
      return res.status(401).json({ error: "E-posta veya şifre hatalı" });
    }

    const ourToken = jwt.sign(
      { email: req.body.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );
    res.json({ token: ourToken });
  } catch (err) {
    console.log("strapi error:", err.response?.data); // ✅
    res.status(401).json({ error: "E-posta veya şifre hatalı" });
  }
});
//Delete
router.delete("/products/:documentId", verifyAdmin, async (req, res) => {
  const STRAPI_URL = process.env.STRAPI_URL;
  const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  try {
    const product = await axios.get(
      `${STRAPI_URL}/api/products/${req.params.documentId}?populate=*`,
      { headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` } },
    );

    const publicId = product.data?.data?.imagePublicId;
    if (publicId) {
      await cloudinary.uploader.destroy(publicId);
    }
    const response = await axios.delete(
      `${STRAPI_URL}/api/products/${req.params.documentId}`,
      { headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` } },
    );
    res.json(response.data);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.response?.data || err.message });
  }
});

// Create Order (grouped — all cart items in one order)
router.post("/orders", async (req, res) => {
  const STRAPI_URL = process.env.STRAPI_URL;
  const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;

  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: "No token provided" });
    }

    const userRes = await axios.get(`${STRAPI_URL}/api/users/me`, {
      headers: { Authorization: authHeader },
    });
    const userId = userRes.data.id;

    const { itemsList, total } = await buildOrder(req.body?.data?.itemsList);

    const response = await axios.post(
      `${STRAPI_URL}/api/orders`,
      {
        data: {
          groupId: `order-${Date.now()}`,
          total,
          itemsList,
          users_permissions_user: userId,
        },
      },
      {
        headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` },
      },
    );

    res.json(withoutCost(response.data));
  } catch (err) {
    if (err instanceof OrderError) {
      return res.status(400).json({ error: err.message });
    }
    console.log("❌ ORDER ERROR:", err.response?.data || err.message);
    res.status(500).json({ error: err.response?.data || err.message });
  }
});
router.get("/orders", async (req, res) => {
  const STRAPI_URL = process.env.STRAPI_URL;
  const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;

  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: "No token provided" });
    }

    const userRes = await axios.get(`${STRAPI_URL}/api/users/me`, {
      headers: { Authorization: authHeader },
    });
    const userId = userRes.data.id;

    const response = await axios.get(
      `${STRAPI_URL}/api/orders?filters[users_permissions_user][id][$eq]=${userId}&populate=*`,
      { headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` } },
    );

    res.json(withoutCost(response.data));
  } catch (err) {
    console.log("❌ GET ORDERS ERROR:", err.response?.data || err.message);
    res.status(500).json({ error: err.response?.data || err.message });
  }
});

// Delete Order
router.delete("/orders/:documentId", verifyOrderOwner, async (req, res) => {
  const STRAPI_URL = process.env.STRAPI_URL;
  const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;

  try {
    await axios.delete(`${STRAPI_URL}/api/orders/${req.params.documentId}`, {
      headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` },
    });
    res.json({ success: true });
  } catch (err) {
    console.log("❌ DELETE ORDER ERROR:", err.response?.data || err.message);
    res.status(500).json({ error: err.response?.data || err.message });
  }
});

// Update Order quantity
router.put("/orders/:documentId", verifyOrderOwner, async (req, res) => {
  const STRAPI_URL = process.env.STRAPI_URL;
  const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;

  try {
    // The new total comes from the product's current price, not from the browser.
    const { itemsList, total } = await buildOrder([
      { productCode: req.order.productCode, quantity: req.body?.data?.quantity },
    ]);
    const { quantity } = itemsList[0];
    const response = await axios.put(
      `${STRAPI_URL}/api/orders/${req.params.documentId}`,
      { data: { quantity, total } },
      { headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` } },
    );
    res.json(withoutCost(response.data));
  } catch (err) {
    if (err instanceof OrderError) {
      return res.status(400).json({ error: err.message });
    }
    console.log("❌ UPDATE ORDER ERROR:", err.response?.data || err.message);
    res.status(500).json({ error: err.response?.data || err.message });
  }
});
export default router;
