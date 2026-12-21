import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import CardItem from "../CardItem/cardItem";
import Pagination from "../Pagonation/pagination";
import axios from "axios";

const FILTERS = [
    { label: "Tümü", value: "Tümü" },
    { label: "Lambalar", value: "Lambalar" },
    { label: "Avizeler", value: "Avizeler" },
    { label: "Spot & LED", value: "Spot & LED" },
    { label: "Dekoratif", value: "Dekoratif" },
];

function CardList({ categorySlug, title, admin = false }) {
    const [activeFilter, setActiveFilter] = useState("Tümü");
    const [loading, setLoading] = useState(true);
    const [products, setProducts] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageCount, setPageCount] = useState(1);
    const [total, setTotal] = useState(0);
    const sectionRef = useRef(null);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        // Sayfanın en üstüne değil, ürün listesinin başına dön.
        sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    function handleDelete(id) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
    }

    useEffect(() => {
        setCurrentPage(1);
    }, [categorySlug]);

    useEffect(() => {
        async function fetchProducts() {
            setLoading(true);
            try {
                // Maliyet yalnızca yönetici adresinden gelir.
                const base = admin
                    ? `${import.meta.env.VITE_BACKEND_URL}/api/admin/products`
                    : `${import.meta.env.VITE_API_URL}/api/products`;
                const url = categorySlug
                    ? `${base}?populate=*&filters[category][slug][$eq]=${categorySlug}&pagination[page]=${currentPage}&pagination[pageSize]=20&sort=createdAt:desc`
                    : `${base}?populate=*&pagination[page]=${currentPage}&pagination[pageSize]=20&sort=createdAt:desc`;

                const res = await axios.get(url, admin
                    ? { headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` } }
                    : undefined);
                setProducts(res.data.data);
                if (res.data.meta?.pagination) {
                    setPageCount(res.data.meta.pagination.pageCount);
                    setTotal(res.data.meta.pagination.total);
                }
            } catch (err) {
                console.log(err);
            } finally {
                setLoading(false);
            }
        }
        fetchProducts();
    }, [categorySlug, currentPage, admin]);

    const filteredProducts =
        activeFilter === "Tümü"
            ? products
            : products.filter((p) => p.category?.name === activeFilter);

    const sectionTitle = title || (categorySlug ? "Ürünler" : "Öne Çıkan Ürünler");
    const shownCount = activeFilter === "Tümü" ? total : filteredProducts.length;

    return (
        <section ref={sectionRef} className="scroll-mt-28 sm:scroll-mt-36 md:scroll-mt-24 py-10 md:py-14 bg-surface">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-end justify-between gap-4 mb-6">
                    <h2 className="text-2xl md:text-3xl font-bold text-ink tracking-tight">{sectionTitle}</h2>

                    {!loading && (
                        <p className="text-sm text-ink-muted whitespace-nowrap">
                            <span className="font-semibold text-ink">{shownCount}</span> ürün
                        </p>
                    )}
                </div>

                {!categorySlug && (
                    <div className="flex flex-wrap gap-2 mb-8 pb-6 border-b border-surface-border">
                        {FILTERS.map(({ label, value }) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => setActiveFilter(value)}
                                className={`px-4 py-2 text-sm font-medium rounded-full transition-all ${
                                    activeFilter === value
                                        ? "bg-ink text-white"
                                        : "bg-white text-ink-muted border border-surface-border hover:border-ink/20 hover:text-ink"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                )}

                {loading ? (
                    <div className="product-grid">
                        {[...Array(products.length || 8)].map((_, i) => (
                            <div key={i} className="rounded-2xl border border-surface-border overflow-hidden animate-pulse">
                                <div className="aspect-square bg-surface-muted" />
                                <div className="p-4 space-y-2">
                                    <div className="h-3 bg-surface-muted rounded w-1/3" />
                                    <div className="h-4 bg-surface-muted rounded w-4/5" />
                                    <div className="h-5 bg-surface-muted rounded w-1/2 mt-3" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredProducts?.length === 0 ? (
                    <div className="text-center py-20 px-4 rounded-2xl bg-white border border-surface-border">
                        <p className="text-ink-muted">Bu filtrede ürün bulunamadı.</p>
                        {!categorySlug && (
                            <button
                                type="button"
                                onClick={() => setActiveFilter("Tümü")}
                                className="mt-4 text-sm font-semibold text-brand hover:underline"
                            >
                                Tüm ürünleri göster
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="product-grid">
                        {filteredProducts?.map((product) => (
                            <CardItem key={product.id} product={product} onDelete={handleDelete} showCategory={!categorySlug} />
                        ))}
                    </div>
                )}

                {!loading && filteredProducts?.length > 0 && (
                    <Pagination currentPage={currentPage} setCurrentPage={handlePageChange} pageCount={pageCount} />
                )}

                {!categorySlug && !loading && filteredProducts?.length > 0 && (
                    <div className="text-center mt-4">
                        <Link
                            to="/chandeliers"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-brand-dark transition-colors"
                        >
                            Tüm kategorilere göz at
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                            </svg>
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}

export default CardList;
