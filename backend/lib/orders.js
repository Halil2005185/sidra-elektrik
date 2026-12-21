import axios from "axios";

export class OrderError extends Error {}

const MAX_ITEMS = 100;
const MAX_QUANTITY = 999;

const round = (value) => Math.round(value * 100) / 100;

function readQuantity(value) {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    throw new OrderError("Geçersiz adet");
  }
  return quantity;
}

// Builds the order from the store's own products. The browser only chooses the
// product code and the quantity: prices sent by the browser are ignored.
export async function buildOrder(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_ITEMS) {
    throw new OrderError("Sepet geçersiz");
  }

  const wanted = new Map();
  for (const item of items) {
    const code = item?.productCode;
    if (typeof code !== "string" || !code) {
      throw new OrderError("Ürün kodu zorunludur");
    }
    wanted.set(code, readQuantity((wanted.get(code) || 0) + readQuantity(item.quantity)));
  }

  const params = { "pagination[pageSize]": MAX_ITEMS };
  [...wanted.keys()].forEach((code, i) => {
    params[`filters[productCode][$in][${i}]`] = code;
  });
  const res = await axios.get(`${process.env.STRAPI_URL}/api/products`, {
    params,
    headers: { Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}` },
  });
  const products = new Map(res.data.data.map((p) => [p.productCode, p]));

  const itemsList = [...wanted].map(([code, quantity]) => {
    const product = products.get(code);
    const price = Number(product?.price);
    if (!product || !(price > 0)) {
      throw new OrderError(`Ürün bulunamadı: ${code}`);
    }
    return {
      productId: product.id,
      productName: product.name,
      productCode: code,
      imageUrl: product.imageUrl,
      price,
      quantity,
      total: round(price * quantity),
    };
  });

  return {
    itemsList,
    total: round(itemsList.reduce((sum, item) => sum + item.total, 0)),
  };
}

// Removes the cost price, at any depth, before data goes to a customer.
export function withoutCost(value) {
  if (Array.isArray(value)) return value.map(withoutCost);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => key !== "cost")
        .map(([key, child]) => [key, withoutCost(child)]),
    );
  }
  return value;
}
