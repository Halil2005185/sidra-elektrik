function Pagination({ currentPage, setCurrentPage, pageCount }) {
    if (pageCount <= 1) return null;

    const getPages = () => {
        if (pageCount <= 5) return Array.from({ length: pageCount }, (_, i) => i + 1);
        if (currentPage <= 3) return [1, 2, 3, 4, "...", pageCount];
        if (currentPage >= pageCount - 2) return [1, "...", pageCount - 3, pageCount - 2, pageCount - 1, pageCount];
        return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", pageCount];
    };

    return (
        <div className="flex items-center justify-center gap-1 sm:gap-2 mt-12 select-none">
            <button
                type="button"
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === 1
                        ? "text-ink-faint cursor-not-allowed"
                        : "text-ink hover:bg-surface-muted"
                }`}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
                <span className="hidden sm:inline">Önceki</span>
            </button>

            <div className="flex items-center gap-1">
                {getPages().map((page, i) =>
                    page === "..." ? (
                        <span key={`ellipsis-${i}`} className="h-9 w-9 flex items-center justify-center text-ink-faint">
                            …
                        </span>
                    ) : (
                        <button
                            key={page}
                            type="button"
                            onClick={() => setCurrentPage(page)}
                            className={`h-9 min-w-[2.25rem] px-2 rounded-lg text-sm font-semibold transition-colors ${
                                currentPage === page
                                    ? "bg-ink text-white"
                                    : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                            }`}
                        >
                            {page}
                        </button>
                    )
                )}
            </div>

            <button
                type="button"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === pageCount}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === pageCount
                        ? "text-ink-faint cursor-not-allowed"
                        : "text-ink hover:bg-surface-muted"
                }`}
            >
                <span className="hidden sm:inline">Sonraki</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
            </button>
        </div>
    );
}

export default Pagination;
