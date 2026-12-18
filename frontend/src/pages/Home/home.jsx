import CardList from "../../components/CardList/cardList";
import { Link } from "react-router-dom";
import ScrollTop from "../../components/ScrollTop/scrollTop";

const categories = [
    {
        label: "Avizeler",
        href: "/chandeliers",
        desc: "Salon ve yemek odası",
        image: "/images/products/rose-gold-kristal-avize.webp",
        className: "sm:col-span-2 md:row-span-2",
    },
    {
        label: "Lambalar",
        href: "/lamps",
        desc: "Masa ve sarkıt",
        image: "/images/products/bakir-sarkit-lamba-5-li-set.webp",
    },
    {
        label: "Spot & LED",
        href: "/spotlights-led",
        desc: "Modern aydınlatma",
        image: "/images/products/siva-ustu-silindir-spot-sari-isik.webp",
    },
    {
        label: "Dekoratif",
        href: "/decorative",
        desc: "Ambiyans ışıkları",
        image: "/images/products/petek-desenli-seramik-gece-lambasi.webp",
    },
    {
        label: "Aksesuarlar",
        href: "/accessory",
        desc: "Tamamlayıcı ürünler",
        image: "/images/products/edison-rustik-ampul-st64.webp",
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

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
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

                    <div className="hidden lg:grid grid-cols-2 gap-4 h-[440px]">
                        <img src="/images/products/kraliyet-kristal-avize-24-kollu.webp" alt="Kristal avize" className="w-full h-full min-h-0 object-cover rounded-3xl shadow-card-hover" />
                        <div className="grid grid-rows-2 gap-4 min-h-0">
                            <img src="/images/products/beyaz-kubbe-masa-lambasi.webp" alt="Masa lambası" className="w-full h-full min-h-0 object-cover rounded-3xl shadow-card-hover" />
                            <img src="/images/products/bakir-kubbe-sarkit-lamba.webp" alt="Sarkıt lamba" className="w-full h-full min-h-0 object-cover rounded-3xl shadow-card-hover" />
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 auto-rows-[170px] md:auto-rows-[210px]">
                        {categories.map(({ label, href, desc, image, className = "" }) => (
                            <Link
                                key={label}
                                to={href}
                                className={`group relative flex flex-col justify-end p-5 rounded-2xl overflow-hidden text-white ${className}`}
                            >
                                <img
                                    src={image}
                                    alt=""
                                    loading="lazy"
                                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                                <div className="relative">
                                    <h3 className="text-lg font-bold">{label}</h3>
                                    <p className="text-sm text-white/85 mt-0.5">{desc}</p>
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

            <CardList title="Öne Çıkan Ürünler" />
            <ScrollTop />
        </main>
    );
}

export default Home;
