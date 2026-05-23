/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#C17F24",
          dark: "#9A6319",
          light: "#E5A84A",
          muted: "#F5EBD9",
        },
        surface: {
          DEFAULT: "#FAFAF9",
          card: "#FFFFFF",
          muted: "#F5F5F4",
          border: "#E7E5E4",
        },
        ink: {
          DEFAULT: "#1C1917",
          soft: "#44403C",
          muted: "#78716C",
          faint: "#A8A29E",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(28, 25, 23, 0.06), 0 4px 16px rgba(28, 25, 23, 0.04)",
        "card-hover": "0 8px 30px rgba(28, 25, 23, 0.1)",
      },
    },
  },
  plugins: [],
};
