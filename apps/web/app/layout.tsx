import '../styles/globals.css';
import type { ReactNode } from 'react';
import { ThemeProvider } from '../components/ThemeProvider';

export const metadata = {
  title: 'ExpenseApp',
  description: 'Premium web-only expense tracking application',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
