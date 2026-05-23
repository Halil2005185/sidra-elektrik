import CardList from "../../components/CardList/cardList";
import { Link } from "react-router-dom";
import ScrollTop from "../../components/ScrollTop/scrollTop";

const categories = [
    {
        label: "Avizeler",
        href: "/chandeliers",
        desc: "Salon ve yemek odası",
        className: "md:col-span-2 md:row-span-2 bg-gradient-to-br from-stone-800 to-stone-900",
    },
    {
        label: "Lambalar",
        href: "/lamps",
        desc: "Masa ve sarkıt",
        className: "bg-gradient-to-br from-amber-800 to-amber-900",
    },
    {
        label: "Spot & LED",
        href: "/spotlights-led",
        desc: "Modern aydınlatma",
        className: "bg-gradient-to-br from-stone-600 to-stone-700",
    },
    {
        label: "Dekoratif",
        href: "/decorative",
        desc: "Ambiyans ışıkları",
        className: "bg-gradient-to-br from-amber-700 to-orange-800",
    },
    {
        label: "Aksesuarlar",
        href: "/accessory",
        desc: "Tamamlayıcı ürünler",
        className: "md:col-span-2 bg-gradient-to-br from-stone-700 to-stone-800",
    },
];

const features = [
    { title: "Hızlı Kargo", desc: "24–48 saat teslimat" },
    { title: "Güvenli Ödeme", desc: "SSL korumalı alışveriş" },
    { title: "Kolay İade", desc: "30 gün iade garantisi" },
    { title: "7/24 Destek", desc: "Uzman müşteri hizmeti" },
];

function Home() {
    const year = new Date().getFullYear();

    return (
        <main>
            <section className="relative bg-white border-b border-surface-border overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-muted/60 via-transparent to-transparent pointer-events-none" />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <div className="max-w-2xl">
                        <span className="inline-block text-xs font-semibold uppercase tracking-widest text-brand mb-4">
                            Sidra Elektrik · {year}
                        </span>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-ink leading-[1.1] tracking-tight">
                            Mekânınıza{" "}
                            <span className="text-brand">ışık</span> katın
                        </h1>
                        <p className="mt-5 text-lg text-ink-muted leading-relaxed max-w-xl">
                            Avize, lamba, spot ve dekoratif aydınlatmada geniş ürün yelpazesi. Kaliteli malzeme, şık tasarım.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link
                                to="/chandeliers"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-ink text-white text-sm font-semibold rounded-full hover:bg-ink-soft transition-colors"
                            >
                                Ürünleri Keşfet
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                </svg>
                            </Link>
                            <Link
                                to="/contact"
                                className="inline-flex items-center px-6 py-3 text-sm font-semibold text-ink border border-surface-border rounded-full hover:bg-surface-muted transition-colors"
                            >
                                İletişim
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <section className="border-b border-surface-border bg-surface-muted/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {features.map(({ title, desc }) => (
                        <div key={title} className="text-center lg:text-left">
                            <p className="text-sm font-semibold text-ink">{title}</p>
                            <p className="text-xs text-ink-muted mt-0.5">{desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="py-14 md:py-16 bg-surface">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="mb-8">
                        <h2 className="text-2xl md:text-3xl font-bold text-ink">Kategoriler</h2>
                        <p className="text-ink-muted text-sm mt-1">İhtiyacınıza uygun koleksiyonu seçin</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 auto-rows-[140px] md:auto-rows-[160px]">
                        {categories.map(({ label, href, desc, className }) => (
                            <Link
                                key={label}
                                to={href}
                                className={`group relative flex flex-col justify-end p-5 rounded-2xl overflow-hidden text-white ${className}`}
                            >
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300" />
                                <div className="relative">
                                    <h3 className="text-lg font-bold">{label}</h3>
                                    <p className="text-sm text-white/75 mt-0.5">{desc}</p>
                                    <span className="inline-flex items-center gap-1 mt-3 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                                        İncele
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                        </svg>
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <CardList title="Öne Çıkan Ürünler" subtitle="Yeni eklenen ve popüler modeller." />
            <ScrollTop />
        </main>
    );
}

export default Home;
