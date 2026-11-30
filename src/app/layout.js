import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata = {
  title: 'Spark-Watch | Smart Campus Monitoring',
  description: 'Monitor. Analyse. Optimise. Make every resource count.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-black antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
