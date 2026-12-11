export const metadata = {
  title: "WL Pass",
  description: "Check if a wallet holds a WL Pass",
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 32'%3E%3Cpath d='M14 0L4 32H0L10 0H14Z' fill='%232B4CFF'/%3E%3Cpath d='M28 0L18 32H14L24 0H28Z' fill='%232B4CFF'/%3E%3C/svg%3E",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap"
        />
      </head>
      <body style={{ margin: 0, fontFamily: "Inter, sans-serif", color: "#0B0B0C", background: "#fff" }}>
        {children}
      </body>
    </html>
  );
}
