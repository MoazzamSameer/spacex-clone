import "./globals.css";

export const metadata = {
  title: "SpaceX Clone — Educational Rebuild",
  description:
    "A full-stack React (Next.js) recreation of the spacex.com landing page, built for learning. Layout, styling, and interactivity cloned with original copy and public-domain imagery.",
  metadataBase: new URL("http://localhost:3000"),
};

export const viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
