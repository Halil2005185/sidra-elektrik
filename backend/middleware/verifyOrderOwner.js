import axios from "axios";

// Only the customer who made the order can change or delete it.
async function verifyOrderOwner(req, res, next) {
  const STRAPI_URL = process.env.STRAPI_URL;
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "No token provided" });
  }

  let userId;
  try {
    const userRes = await axios.get(`${STRAPI_URL}/api/users/me`, {
      headers: { Authorization: authHeader },
    });
    userId = userRes.data?.id;
  } catch (err) {
    if (!err.response) {
      return res.status(502).json({ error: "Could not reach the server" });
    }
  }
  if (!userId) {
    return res.status(401).json({ error: "Invalid token" });
  }

  try {
    const orderRes = await axios.get(`${STRAPI_URL}/api/orders`, {
      params: {
        "filters[documentId][$eq]": req.params.documentId,
        "filters[users_permissions_user][id][$eq]": userId,
      },
      headers: { Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}` },
    });
    if (!orderRes.data?.data?.length) {
      return res.status(404).json({ error: "Order not found" });
    }
    req.order = orderRes.data.data[0];
    next();
  } catch (err) {
    console.log("ORDER CHECK ERROR:", err.response?.data || err.message);
    res.status(500).json({ error: "Could not check the order" });
  }
}

export default verifyOrderOwner;
