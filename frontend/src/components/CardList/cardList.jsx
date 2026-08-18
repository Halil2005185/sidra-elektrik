import { useEffect, useState } from "react";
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

function CardList({ categorySlug, title, subtitle }) {
    const [activeFilter, setActiveFilter] = useState("Tümü");
    const [loading, setLoading] = useState(true);
    const [products, setProducts] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageCount, setPageCount] = useState(1);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: "smooth" });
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
                const url = categorySlug
                    ? `${import.meta.env.VITE_API_URL}/api/products?populate=*&filters[category][slug][$eq]=${categorySlug}&pagination[page]=${currentPage}&pagination[pageSize]=20&sort=createdAt:desc`
                    : `${import.meta.env.VITE_API_URL}/api/products?populate=*&pagination[page]=${currentPage}&pagination[pageSize]=20&sort=createdAt:desc`;

                const res = await axios.get(url);
                setProducts(res.data.data);
                if (res.data.meta?.pagination) {
                    setPageCount(res.data.meta.pagination.pageCount);
                }
            } catch (err) {
                console.log(err);
            } finally {
                setLoading(false);
            }
        }
        fetchProducts();
    }, [categorySlug, currentPage]);

    const filteredProducts =
        activeFilter === "Tümü"
            ? products
            : products.filter((p) => p.category?.name === activeFilter);

    const sectionTitle = title || (categorySlug ? "Ürünler" : "Öne Çıkan Ürünler");
    const sectionSubtitle =
        subtitle ||
        (categorySlug
            ? "Kategorideki tüm ürünleri inceleyin."
            : "En yeni aydınlatma ürünlerimizi keşfedin.");

    return (
        <section className="py-12 md:py-16 bg-surface">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-ink tracking-tight">{sectionTitle}</h2>
                        <p className="text-ink-muted text-sm mt-1 max-w-lg">{sectionSubtitle}</p>
                    </div>

                    {!categorySlug && !loading && (
                        <p className="text-sm text-ink-faint">
                            <span className="font-semibold text-ink">{filteredProducts?.length}</span> ürün gösteriliyor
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
                        {[...Array(8)].map((_, i) => (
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
                            <CardItem key={product.id} product={product} onDelete={handleDelete} />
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
