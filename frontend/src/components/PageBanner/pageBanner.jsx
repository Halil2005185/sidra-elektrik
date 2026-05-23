import { Link } from "react-router-dom";

function PageBanner({ title, highlight, subtitle, breadcrumb }) {
    return (
        <section className="bg-white border-b border-surface-border">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12">
                <nav className="flex items-center gap-2 text-xs text-ink-faint mb-4">
                    <Link to="/" className="hover:text-brand transition-colors">
                        Ana Sayfa
                    </Link>
                    <span>/</span>
                    <span className="text-ink-muted font-medium">{breadcrumb}</span>
                </nav>

                <h1 className="text-3xl md:text-4xl font-bold text-ink tracking-tight">
                    {title}{" "}
                    {highlight && <span className="text-brand">{highlight}</span>}
                </h1>

                {subtitle && (
                    <p className="text-ink-muted text-base mt-3 max-w-2xl leading-relaxed">{subtitle}</p>
                )}
            </div>
        </section>
    );
}

export default PageBanner;
