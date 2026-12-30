import "./globals.css";

export const metadata = {
  title: "BLACKBOX | Unbound Systems",
  description: "Every trace tells a story.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
