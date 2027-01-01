import "./globals.css";
export const metadata = { title: "La Tablée, catering", description: "Seasonal catering for weddings and company lunches." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="font-sans">{children}</body></html>;
}
