import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ProfileImage from "/images/TonyStark.webp";

function Header() {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [fevoriNum, setFevoriNum] = useState(JSON.parse(localStorage.getItem("favorites") || "[]"));
    const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));
    const [adminToken, setAdminToken] = useState(localStorage.getItem("adminToken"));

    useEffect(() => {
        function handleStorage() {
            setUser(JSON.parse(localStorage.getItem("user")));
            setAdminToken(localStorage.getItem("adminToken"));
            setFevoriNum(JSON.parse(localStorage.getItem("favorites") || "[]"));
        }
        window.addEventListener("storage", handleStorage);
        return () => window.removeEventListener("storage", handleStorage);
    }, []);

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [pathname]);

    const navLinks = [
        { label: "Ana Sayfa", href: "/" },
        { label: "Avizeler", href: "/chandeliers" },
        { label: "Lambalar", href: "/lamps" },
        { label: "Spot & LED", href: "/spotlights-led" },
        { label: "Dekoratif", href: "/decorative" },
        { label: "Aksesuarlar", href: "/accessory" },
        { label: "İletişim", href: "/contact" },
        ...(adminToken ? [{ label: "Admin", href: "/admin/admin-mian" }] : []),
    ];

    function logOut() {
        localStorage.clear();
        window.dispatchEvent(new Event("storage"));
    }

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const emailLink = isMobile
        ? "mailto:ismailhalil073@gmail.com?subject=Hello&body=Hi%20Halil,"
        : "https://mail.google.com/mail/?view=cm&fs=1&to=ismailhalil073@gmail.com&su=Hello&body=Hi%20Halil,";

    return (
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-surface-border shadow-sm">
            <div className="hidden sm:block bg-ink text-white/90 text-xs">
                <div className="max-w-7xl mx-auto px-4 h-8 flex items-center justify-between">
                    <span>Hızlı teslimat · Güvenli ödeme</span>
                    <div className="flex items-center gap-4">
                        <a href="https://wa.me/905399879801" target="_blank" rel="noopener noreferrer" className="hover:text-brand-light transition-colors">
                            0539 987 98 01
                        </a>
                        <a href={emailLink} target={isMobile ? "_self" : "_blank"} rel="noopener noreferrer" className="hidden md:inline hover:text-brand-light transition-colors">
                            ismailhalil073@gmail.com
                        </a>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4">
                <div className="flex items-center justify-between gap-4 h-16 md:h-[4.5rem]">
                    <Link to="/" className="flex-shrink-0">
                        <img src="/images/Logo-removebg.png" alt="Sidra Elektrik" className="h-11 md:h-12 w-auto object-contain" />
                    </Link>

                    <nav className="hidden lg:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                to={link.href}
                                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                                    pathname === link.href
                                        ? "text-brand bg-brand-muted"
                                        : "text-ink-muted hover:text-ink hover:bg-surface-muted"
                                }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="hidden md:flex flex-1 max-w-xs mx-4">
                        <form
                            className="flex w-full rounded-full border border-surface-border overflow-hidden focus-within:border-brand/50 focus-within:ring-2 focus-within:ring-brand/10"
                            onSubmit={(e) => {
                                e.preventDefault();
                                navigate(`/search?q=${searchQuery}`);
                                setSearchQuery("");
                            }}
                        >
                            <input
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                type="search"
                                placeholder="Ürün ara..."
                                className="flex-1 px-4 py-2 text-sm bg-surface-muted outline-none"
                            />
                            <button type="submit" className="px-4 bg-ink text-white text-sm font-medium hover:bg-ink-soft transition-colors">
                                Ara
                            </button>
                        </form>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-2">
                        {user ? (
                            <div className="relative group">
                                <img src={ProfileImage} alt="Profil" className="w-9 h-9 rounded-full object-cover ring-2 ring-surface-border" />
                                <div className="absolute top-full right-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                                    <div className="bg-white border border-surface-border rounded-xl shadow-lg py-1 w-40">
                                        <Link to="/profile" className="block px-4 py-2 text-sm text-ink hover:bg-surface-muted">
                                            Profil
                                        </Link>
                                        <button type="button" onClick={logOut} className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50">
                                            Çıkış
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <Link to="/login" className="p-2 text-ink-muted hover:text-ink rounded-lg hover:bg-surface-muted" title="Giriş">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                                </svg>
                            </Link>
                        )}

                        <Link to="/favori" className="relative p-2 text-ink-muted hover:text-ink rounded-lg hover:bg-surface-muted" title="Favoriler">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                            </svg>
                            {fevoriNum.length > 0 && (
                                <span className="absolute top-0.5 right-0.5 h-4 min-w-[1rem] px-0.5 bg-rose-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                                    {fevoriNum.length}
                                </span>
                            )}
                        </Link>

                        <Link to="/myOrders" className="p-2 text-ink-muted hover:text-ink rounded-lg hover:bg-surface-muted" title="Siparişler">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121 0 2.09-.773 2.34-1.868l1.96-8.595A1.125 1.125 0 0020.023 3H5.625l-.632 2.521M7.5 14.25l-1.044-4.771" />
                            </svg>
                        </Link>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="lg:hidden p-2 text-ink-muted hover:text-ink rounded-lg hover:bg-surface-muted"
                            aria-label="Menü"
                        >
                            {mobileMenuOpen ? (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                                </svg>
                            )}
                        </button>
                    </div>
                </div>

                <form
                    className="md:hidden pb-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        navigate(`/search?q=${searchQuery}`);
                        setSearchQuery("");
                    }}
                >
                    <div className="flex rounded-full border border-surface-border overflow-hidden">
                        <input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            type="search"
                            placeholder="Ürün ara..."
                            className="flex-1 px-4 py-2 text-sm bg-surface-muted outline-none"
                        />
                        <button type="submit" className="px-4 bg-ink text-white">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </button>
                    </div>
                </form>
            </div>

            {mobileMenuOpen && (
                <div className="lg:hidden fixed inset-0 z-[60]">
                    <button type="button" className="absolute inset-0 bg-ink/30" onClick={() => setMobileMenuOpen(false)} aria-label="Kapat" />
                    <div className="absolute top-0 right-0 h-full w-72 max-w-[85vw] bg-white shadow-xl flex flex-col">
                        <div className="p-4 border-b border-surface-border font-bold text-ink">Menü</div>
                        <ul className="flex-1 overflow-y-auto py-2">
                            {navLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        to={link.href}
                                        className={`block px-5 py-3 text-sm font-medium ${
                                            pathname === link.href ? "text-brand bg-brand-muted" : "text-ink hover:bg-surface-muted"
                                        }`}
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <div className="p-4 border-t border-surface-border text-sm text-ink-muted">
                            <a href="https://wa.me/905399879801" className="hover:text-brand">
                                WhatsApp: 0539 987 98 01
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}

export default Header;
