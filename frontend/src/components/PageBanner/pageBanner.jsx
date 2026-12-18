import { Link } from "react-router-dom";

function PageBanner({ title, highlight, subtitle, breadcrumb, image }) {
    return (
        <section className="relative overflow-hidden bg-ink">
            {image && (
                <div className="absolute inset-y-0 right-0 w-full md:w-1/2">
                    <img src={image} alt="" className="w-full h-full object-cover opacity-40 md:opacity-90" />
                    <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/40 to-transparent" />
                </div>
            )}
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
                <nav className="flex items-center gap-2 text-xs text-white/60 mb-4">
                    <Link to="/" className="hover:text-brand-light transition-colors">
                        Ana Sayfa
                    </Link>
                    <span>/</span>
                    <span className="text-white/90 font-medium">{breadcrumb}</span>
                </nav>

                <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                    {title}{" "}
                    {highlight && <span className="text-brand-light">{highlight}</span>}
                </h1>

                {subtitle && (
                    <p className="text-white/80 text-base mt-3 max-w-xl leading-relaxed">{subtitle}</p>
                )}
            </div>
        </section>
    );
}

export default PageBanner;
