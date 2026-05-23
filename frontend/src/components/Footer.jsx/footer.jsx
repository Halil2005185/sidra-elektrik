import { Link } from "react-router-dom";

function Footer() {
    const currentYear = new Date().getFullYear();

    const categories = [
        { label: "Avizeler", href: "/chandeliers" },
        { label: "Lambalar", href: "/lamps" },
        { label: "Spot & LED", href: "/spotlights-led" },
        { label: "Dekoratif", href: "/decorative" },
        { label: "Aksesuarlar", href: "/accessory" },
    ];

    return (
        <footer className="bg-ink text-white mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
                <div className="space-y-4 sm:col-span-2 lg:col-span-1">
                    <img src="/images/Logo-removebg.png" alt="Sidra Elektrik" className="h-12 w-auto brightness-0 invert opacity-90" />
                    <p className="text-stone-400 text-sm leading-relaxed max-w-xs">
                        Ev, ofis ve ticari mekânlar için kaliteli aydınlatma çözümleri.
                    </p>
                </div>

                <div>
                    <h4 className="text-sm font-semibold mb-4">Kategoriler</h4>
                    <ul className="space-y-2">
                        {categories.map(({ label, href }) => (
                            <li key={label}>
                                <Link to={href} className="text-sm text-stone-400 hover:text-brand-light transition-colors">
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h4 className="text-sm font-semibold mb-4">Site</h4>
                    <ul className="space-y-2">
                        <li><Link to="/" className="text-sm text-stone-400 hover:text-brand-light transition-colors">Ana Sayfa</Link></li>
                        <li><Link to="/contact" className="text-sm text-stone-400 hover:text-brand-light transition-colors">İletişim</Link></li>
                        <li><Link to="/developer" className="text-sm text-stone-400 hover:text-brand-light transition-colors">Geliştirici</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-sm font-semibold mb-4">İletişim</h4>
                    <ul className="space-y-2 text-sm text-stone-400">
                        <li>Karagöz Mah., Gaziantep</li>
                        <li><a href="tel:+905399879801" className="hover:text-brand-light transition-colors">+90 539 987 98 01</a></li>
                        <li><a href="mailto:ismailhalil073@gmail.com" className="hover:text-brand-light transition-colors">ismailhalil073@gmail.com</a></li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-white/10">
                <div className="max-w-7xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
                    <p>© {currentYear} Sidra Elektrik. Tüm hakları saklıdır.</p>
                    <p>sidra-elektrik.com</p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
