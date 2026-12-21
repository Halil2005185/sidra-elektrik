import axios from "axios";
import { useState } from "react";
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

    if (isDeleted) return null;

    return (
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
                    {adminToken && product.cost != null && (
                        <p className="text-xs text-ink-faint">
                            Maliyet: <span className="font-semibold text-ink-muted">{formatPrice(product.cost)} ₺</span>
                        </p>
                    )}
                </div>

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
    );
}

export default CardItem;
