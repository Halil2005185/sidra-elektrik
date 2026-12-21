// Süresi dolmuş token'ı siler; böylece yönetici yeniden giriş sayfasına yönlendirilir.
export function getAdminToken() {
    const token = localStorage.getItem("adminToken");
    if (!token) return null;
    try {
        const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const { exp } = JSON.parse(atob(payload));
        if (exp && exp * 1000 <= Date.now()) {
            localStorage.removeItem("adminToken");
            return null;
        }
    } catch {
        // Demo token'ı JWT değildir; son karar sunucunundur.
    }
    return token;
}
