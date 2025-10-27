// src/app/layout.js
import './globals.css';
import NavBar from '../components/NavBar';

export const metadata = {
  title: 'IAMDE Plataforma',
  description: 'Gestión académica y administrativa',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body suppressHydrationWarning={true} className="bg-iamde-bg">
        <NavBar />
        <main className="max-w-6xl mx-auto px-4 py-6">
          {children}
        </main>
      </body>
    </html>
  );
}
