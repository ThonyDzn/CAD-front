import "./globals.css";
import Footer from "./components/footer/page";
import Header from "./components/header/page";

export const metadata = {
  title: "CADê",
  description: "Aplicação web para gerar automaticamente documentações técnicas",
};

export default function RootLayout({ children }) {
  return (
    <>
    <Header /> 
    <html lang="pt-BR">

      <body>{children}</body>

    </html>
    <Footer />
    </>
  );
}
