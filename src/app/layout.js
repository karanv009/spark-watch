import localFont from 'next/font/local';
import './globals.css';

const inter = localFont({
  src: './fonts/inter-latin-variable.woff2',
  weight: '100 900',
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
