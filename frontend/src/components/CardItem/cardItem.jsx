import axios from "axios";
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

function formatPrice(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return value;
    return new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(num);
}

function CardItem({ product, onDelete, showCategory = true }) {
    const { pathname } = useLocation();
    const isAdminList = pathname === "/admin/admin-allProduct";
    const adminToken = localStorage.getItem("adminToken");

    const [isFavorited, setIsFavorited] = useState(() => {
        const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
        return favorites.includes(product?.id);
    });
    const [deleteConfirm, setDeleteConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isDeleted, setIsDeleted] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const [quantity, setQuantity] = useState(1);

    async function handleDeleteClick() {
        if (!deleteConfirm) {
            setDeleteConfirm(true);
            setTimeout(() => setDeleteConfirm(false), 3000);
            return;
        }
        setIsDeleting(true);
        try {
            const token = localStorage.getItem("adminToken");
            await axios.delete(
                `${import.meta.env.VITE_BACKEND_URL}/api/admin/products/${product.documentId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setIsDeleted(true);
            setTimeout(() => onDelete(product.id), 400);
        } catch (err) {
            console.log(err);
            setIsDeleting(false);
            setDeleteConfirm(false);
        }
    }

    const handleFavorite = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
        if (isFavorited) {
            localStorage.setItem("favorites", JSON.stringify(favorites.filter((id) => id !== product.id)));
        } else {
            favorites.push(product.id);
            localStorage.setItem("favorites", JSON.stringify(favorites));
        }
        setIsFavorited(!isFavorited);
        window.dispatchEvent(new Event("storage"));
    };

    function handleAddToCart(e) {
        e.preventDefault();
        const userToken = localStorage.getItem("usertoken");
        if (!userToken) {
            alert("Sepete eklemek için giriş yapın.");
            return;
        }
        const cart = JSON.parse(localStorage.getItem("cart") || "[]");
        const existingItem = cart.find((item) => item.productCode === product.productCode);
        if (existingItem) {
            existingItem.quantity += quantity;
            existingItem.total = existingItem.price * existingItem.quantity;
        } else {
            cart.push({
                price: product.price,
                cost: product.cost,
                quantity,
                total: product.price * quantity,
                productCode: product.productCode,
                productId: product.documentId,
                productName: product.name,
                imageUrl: product.imageUrl,
            });
        }
        localStorage.setItem("cart", JSON.stringify(cart));
        window.dispatchEvent(new Event("storage"));
        setCartOpen(false);
        setQuantity(1);
    }

    useEffect(() => {
        if (!cartOpen) return;
        const onKey = (e) => e.key === "Escape" && setCartOpen(false);
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [cartOpen]);

    if (isDeleted) return null;

    return (
        <>
            <article
                className={`group relative flex flex-col bg-surface-card rounded-2xl border border-surface-border overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-1 hover:border-brand/30 transition-all duration-300 ${isDeleting ? "opacity-60 pointer-events-none" : ""}`}
            >
                <div className="relative aspect-square bg-surface-muted overflow-hidden">
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {showCategory && product.category?.name && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide bg-white/95 text-ink-muted rounded-md shadow-sm">
                            {product.category.name}
                        </span>
                    )}

                    <button
                        type="button"
                        onClick={handleFavorite}
                        aria-label={isFavorited ? "Favorilerden çıkar" : "Favorilere ekle"}
                        className={`absolute top-3 right-3 p-2 rounded-full transition-all duration-200 ${
                            isFavorited
                                ? "bg-rose-500 text-white shadow-md"
                                : "bg-white/95 text-ink-muted hover:text-rose-500 shadow-sm"
                        }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill={isFavorited ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                        </svg>
                    </button>

                    <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                        <button
                            type="button"
                            onClick={() => setCartOpen(true)}
                            className="w-full flex items-center justify-center gap-2 py-2.5 bg-ink text-white text-sm font-semibold rounded-xl hover:bg-ink-soft transition-colors"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0Z" />
                            </svg>
                            Sepete Ekle
                        </button>
                    </div>

                    {isDeleting && (
                        <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                            <div className="h-8 w-8 rounded-full border-2 border-surface-border border-t-brand animate-spin" />
                        </div>
                    )}
                </div>

                <div className="flex flex-col flex-1 p-4 gap-1">
                    <p className="text-[10px] font-mono text-ink-faint tracking-wider">{product.productCode}</p>
                    <h3 className="text-sm font-semibold text-ink leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-brand transition-colors">
                        {product.name}
                    </h3>

                    <div className="mt-auto pt-2 flex items-end justify-between gap-2">
                        <p className="text-lg font-bold text-ink">
                            {formatPrice(product.price)}
                            <span className="text-sm font-medium text-ink-muted ml-0.5">₺</span>
                        </p>
                        {adminToken && (
                            <p className="text-xs text-ink-faint">
                                Maliyet: <span className="font-semibold text-ink-muted">{formatPrice(product.cost)} ₺</span>
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => setCartOpen(true)}
                        className="mt-3 w-full py-2 text-xs font-semibold text-brand border border-brand/30 rounded-lg hover:bg-brand-muted transition-colors md:hidden"
                    >
                        Sepete Ekle
                    </button>

                    {(adminToken || isAdminList) && (
                        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-surface-border">
                            {adminToken && (
                                <Link
                                    to={`/admin/admin-edit-product/${product.documentId}`}
                                    className="flex-1 text-center py-1.5 text-xs font-semibold text-brand border border-brand/30 rounded-lg hover:bg-brand-muted transition-colors"
                                >
                                    Düzenle
                                </Link>
                            )}
                            {isAdminList && (
                                <button
                                    type="button"
                                    onClick={handleDeleteClick}
                                    disabled={isDeleting}
                                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                                        deleteConfirm
                                            ? "bg-rose-600 text-white"
                                            : "text-rose-600 border border-rose-200 hover:bg-rose-50"
                                    }`}
                                >
                                    {deleteConfirm ? "Emin misin?" : "Sil"}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </article>

            {cartOpen && (
                <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
                    <button
                        type="button"
                        className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
                        onClick={() => setCartOpen(false)}
                        aria-label="Kapat"
                    />
                    <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in">
                        <div className="flex gap-4 p-5 border-b border-surface-border">
                            <img src={product.imageUrl} alt="" className="h-20 w-20 object-cover bg-surface-muted rounded-xl" />
                            <div className="flex-1 min-w-0">
                                <p className="text-xs text-ink-faint font-mono">{product.productCode}</p>
                                <h4 className="font-semibold text-ink line-clamp-2 mt-0.5">{product.name}</h4>
                                <p className="text-brand font-bold mt-1">{formatPrice(product.price)} ₺</p>
                            </div>
                            <button type="button" onClick={() => setCartOpen(false)} className="text-ink-faint hover:text-ink p-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleAddToCart} className="p-5 space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-ink-muted">Adet</span>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="h-9 w-9 rounded-lg border border-surface-border text-ink font-bold hover:border-brand/40"
                                    >
                                        −
                                    </button>
                                    <span className="w-10 text-center font-semibold">{quantity}</span>
                                    <button
                                        type="button"
                                        onClick={() => setQuantity(quantity + 1)}
                                        className="h-9 w-9 rounded-lg border border-surface-border text-ink font-bold hover:border-brand/40"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                            <div className="flex items-center justify-between py-3 px-4 bg-surface-muted rounded-xl">
                                <span className="text-sm text-ink-muted">Toplam</span>
                                <span className="text-xl font-bold text-ink">{formatPrice(product.price * quantity)} ₺</span>
                            </div>
                            <button
                                type="submit"
                                className="w-full py-3 bg-brand hover:bg-brand-dark text-white font-semibold rounded-xl transition-colors"
                            >
                                Sepete Ekle
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

export default CardItem;
