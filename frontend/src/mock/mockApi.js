// Strapi ve Express sunucusunun yerine geçen yerel API.
// Sayfalar axios ile aynı adresleri çağırmaya devam eder; yanıtlar burada,
// Strapi'nin döndürdüğü biçimde üretilir. Değişiklikler localStorage'da saklanır.
import { AxiosError } from "axios";
import { categories } from "./data/categories";
import { products as seedProducts } from "./data/products";

// Header çıkışta localStorage.clear() çağırıyor. Bu yüzden veriler bellekte de
// tutulur ve bir sonraki yazmada geri kaydedilir.
const KEYS = { products: "mock.products", orders: "mock.orders", users: "mock.users" };
const DEFAULT_PAGE_SIZE = 25;

export const DEMO_ADMIN = { email: "admin@sidra.com", password: "admin123" };
const DEMO_USER = {
    id: 1,
    username: "Demo Müşteri",
    email: "demo@sidra.com",
    password: "demo123",
    createdAt: "2026-01-15T09:00:00.000Z",
};

function load(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

const db = {
    products: load(KEYS.products, seedProducts),
    orders: load(KEYS.orders, []),
    users: load(KEYS.users, [DEMO_USER]),
};

function persist() {
    for (const [name, key] of Object.entries(KEYS)) {
        // Ürünler değişmediyse kaydetme; böylece data/products.js düzenlemeleri hemen görünür.
        if (db[name] === seedProducts) continue;
        localStorage.setItem(key, JSON.stringify(db[name]));
    }
}

window.addEventListener("storage", (event) => {
    if (event.key === null || event.key === undefined) {
        // Çıkış yapıldı (localStorage.clear): mağaza verisini koru.
        if (!localStorage.getItem(KEYS.users)) persist();
        return;
    }
    // Başka bir sekmede yapılan değişiklik.
    const name = Object.keys(KEYS).find((n) => KEYS[n] === event.key);
    if (name && event.newValue) db[name] = load(event.key, db[name]);
});

class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

const nextId = (list) => list.reduce((max, item) => Math.max(max, item.id), 0) + 1;
const newDocumentId = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const findCategory = (id) => categories.find((c) => String(c.id) === String(id)) ?? null;

function findIndex(list, documentId) {
    const index = list.findIndex((item) => item.documentId === documentId);
    if (index === -1) throw new HttpError(404, "Kayıt bulunamadı");
    return index;
}

function bearer(config) {
    return String(config.headers?.get?.("Authorization") ?? "").replace(/^Bearer\s+/i, "");
}

function requireAdmin(config) {
    if (bearer(config) !== "mock-admin") throw new HttpError(401, "Token bulunamadı");
}

function requireUser(config) {
    const id = bearer(config).replace("mock-user-", "");
    const user = db.users.find((u) => String(u.id) === id);
    if (!user) throw new HttpError(401, "Lütfen giriş yapın");
    return user;
}

function publicUser(user) {
    const copy = { ...user };
    delete copy.password;
    return copy;
}

function listProducts(params) {
    const slug = params.get("filters[category][slug][$eq]");
    const code = params.get("filters[productCode][$eq]");
    const name = params.get("filters[name][$containsi]");
    const ids = [...params].filter(([key]) => key.startsWith("filters[id][$in]")).map(([, id]) => id);
    const lower = (text) => text.toLocaleLowerCase("tr-TR");

    const result = db.products
        .filter(
            (p) =>
                (!slug || p.category?.slug === slug) &&
                (!code || p.productCode === code) &&
                (!name || lower(p.name).includes(lower(name))) &&
                (ids.length === 0 || ids.includes(String(p.id))),
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const page = Number(params.get("pagination[page]")) || 1;
    // Arama ve favori sayfaları sayfa numarası göndermiyor; hepsini tek sayfada ver.
    const pageSize =
        Number(params.get("pagination[pageSize]")) || Math.max(DEFAULT_PAGE_SIZE, result.length);

    return {
        data: result.slice((page - 1) * pageSize, page * pageSize),
        meta: {
            pagination: {
                page,
                pageSize,
                pageCount: Math.ceil(result.length / pageSize),
                total: result.length,
            },
        },
    };
}

function productFields(data) {
    if (!data.name) throw new HttpError(400, "Ürün adı zorunludur");
    if (!data.productCode) throw new HttpError(400, "Ürün kodu zorunludur");
    if (!data.imageUrl) throw new HttpError(400, "Ürün resmi zorunludur");
    return {
        name: data.name,
        productCode: data.productCode,
        imageUrl: data.imageUrl,
        imagePublicId: data.imagePublicId ?? null,
        price: Number(data.price) || 0,
        cost: Number(data.cost) || 0,
        category: findCategory(data.categories),
    };
}

// Yüklenen resmi küçültüp data URL olarak saklar (localStorage ~5 MB ile sınırlı).
async function imageToDataUrl(file) {
    if (!(file instanceof Blob)) throw new HttpError(400, "Resim gönderilmedi");
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.8);
}

function withoutCost(product) {
    const copy = { ...product };
    delete copy.cost;
    return copy;
}

function publicProducts(params) {
    const { data, meta } = listProducts(params);
    return { data: data.map(withoutCost), meta };
}

// Sunucudaki gibi: fiyat tarayıcıdan değil, üründen alınır.
function orderFields(items) {
    if (!items?.length) throw new HttpError(400, "Sepet geçersiz");
    const itemsList = items.map(({ productCode, quantity }) => {
        const product = db.products.find((p) => p.productCode === productCode);
        if (!product) throw new HttpError(400, `Ürün bulunamadı: ${productCode}`);
        if (!Number.isInteger(quantity) || quantity < 1) throw new HttpError(400, "Geçersiz adet");
        return {
            productId: product.id,
            productName: product.name,
            productCode,
            imageUrl: product.imageUrl,
            price: product.price,
            quantity,
            total: product.price * quantity,
        };
    });
    return { itemsList, total: itemsList.reduce((sum, item) => sum + item.total, 0) };
}

const routes = [
    ["GET", /^\/api\/categories$/, () => ({ data: categories })],
    ["GET", /^\/api\/products$/, ({ params }) => publicProducts(params)],
    ["GET", /^\/api\/products\/([^/]+)$/, ({ id }) => ({ data: withoutCost(db.products[findIndex(db.products, id)]) })],

    ["GET", /^\/api\/admin\/products$/, ({ params, config }) => {
        requireAdmin(config);
        return listProducts(params);
    }],
    ["GET", /^\/api\/admin\/products\/([^/]+)$/, ({ id, config }) => {
        requireAdmin(config);
        return { data: db.products[findIndex(db.products, id)] };
    }],

    ["POST", /^\/api\/admin\/login$/, ({ body }) => {
        if (body.email !== DEMO_ADMIN.email || body.password !== DEMO_ADMIN.password) {
            throw new HttpError(401, "E-posta veya şifre hatalı");
        }
        return { token: "mock-admin" };
    }],
    ["POST", /^\/api\/admin\/auth\/login$/, ({ body }) => {
        const user = db.users.find((u) => u.email === body.email && u.password === body.password);
        if (!user) throw new HttpError(400, "E-posta veya şifre hatalı");
        return { jwt: `mock-user-${user.id}`, user: publicUser(user) };
    }],
    ["POST", /^\/api\/admin\/auth\/register$/, ({ body }) => {
        if (db.users.some((u) => u.email === body.email)) {
            throw new HttpError(400, "Bu e-posta adresi zaten kayıtlı");
        }
        const user = {
            id: nextId(db.users),
            username: body.username,
            email: body.email,
            password: body.password,
            createdAt: new Date().toISOString(),
        };
        db.users = [...db.users, user];
        return { jwt: `mock-user-${user.id}`, user: publicUser(user) };
    }],

    ["POST", /^\/api\/admin\/upload$/, async ({ body, config }) => {
        requireAdmin(config);
        return { url: await imageToDataUrl(body.get("file")), public_id: `mock-${Date.now()}` };
    }],
    ["POST", /^\/api\/admin\/products$/, ({ body, config }) => {
        requireAdmin(config);
        const product = {
            id: nextId(db.products),
            documentId: newDocumentId(),
            ...productFields(body.data),
            isNew: Boolean(body.data.isNew),
            isFavorite: false,
            createdAt: new Date().toISOString(),
        };
        db.products = [...db.products, product];
        return { data: product };
    }],
    ["PUT", /^\/api\/admin\/products\/([^/]+)$/, ({ id, body, config }) => {
        requireAdmin(config);
        const index = findIndex(db.products, id);
        const product = { ...db.products[index], ...productFields(body.data) };
        db.products = db.products.with(index, product);
        return { data: product };
    }],
    ["DELETE", /^\/api\/admin\/products\/([^/]+)$/, ({ id, config }) => {
        requireAdmin(config);
        db.products = db.products.toSpliced(findIndex(db.products, id), 1);
        return { success: true };
    }],

    ["GET", /^\/api\/admin\/orders$/, ({ config }) => {
        const user = requireUser(config);
        return { data: db.orders.filter((o) => o.userId === user.id) };
    }],
    ["POST", /^\/api\/admin\/orders$/, ({ body, config }) => {
        const user = requireUser(config);
        const order = {
            id: nextId(db.orders),
            documentId: newDocumentId(),
            groupId: `order-${Date.now()}`,
            ...orderFields(body.data.itemsList),
            userId: user.id,
            createdAt: new Date().toISOString(),
        };
        db.orders = [...db.orders, order];
        return { data: order };
    }],
    ["PUT", /^\/api\/admin\/orders\/([^/]+)$/, ({ id, body, config }) => {
        requireUser(config);
        const index = findIndex(db.orders, id);
        const { quantity } = body.data;
        const { total } = orderFields([{ productCode: db.orders[index].productCode, quantity }]);
        const order = { ...db.orders[index], quantity, total };
        db.orders = db.orders.with(index, order);
        return { data: order };
    }],
    ["DELETE", /^\/api\/admin\/orders\/([^/]+)$/, ({ id, config }) => {
        requireUser(config);
        db.orders = db.orders.toSpliced(findIndex(db.orders, id), 1);
        return { success: true };
    }],
];

function parseBody(data) {
    return typeof data === "string" ? JSON.parse(data) : data;
}

// axios adapter: ağa çıkmadan yanıt üretir.
export async function mockAdapter(config) {
    // VITE_API_URL tanımsızken adres "undefined/api/..." olur; yalnızca /api sonrası önemli.
    const url = new URL(config.url.slice(config.url.indexOf("/api/")), window.location.origin);
    const method = config.method.toUpperCase();
    const respond = (status, data) => ({ data, status, statusText: "", headers: {}, config, request: null });

    try {
        for (const [routeMethod, pattern, handler] of routes) {
            const match = routeMethod === method && url.pathname.match(pattern);
            if (!match) continue;
            const previous = { ...db };
            const result = await handler({
                id: match[1],
                params: url.searchParams,
                body: parseBody(config.data),
                config,
            });
            if (method !== "GET") {
                try {
                    persist();
                } catch {
                    Object.assign(db, previous);
                    throw new HttpError(507, "Tarayıcı depolama alanı dolu");
                }
            }
            // Bileşenler yerel veriyi değiştiremesin diye kopya döndür.
            return respond(200, structuredClone(result));
        }
        throw new HttpError(404, `Tanımsız adres: ${method} ${url.pathname}`);
    } catch (err) {
        if (!(err instanceof HttpError)) throw err;
        throw new AxiosError(
            err.message,
            AxiosError.ERR_BAD_REQUEST,
            config,
            null,
            respond(err.status, { error: { message: err.message } }),
        );
    }
}
