import "./globals.css";
import Footer from "./components/footer/page";
import Header from "./components/header/page";
import { AuthProvider } from "./lib/auth-context";

export const metadata = {
  title: "CADê",
  description: "Sistema de processamento DXF",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <AuthProvider>
          <Header />
          {children}
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
