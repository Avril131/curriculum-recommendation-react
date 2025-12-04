import type { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

interface PageLayoutProps {
  children: ReactNode;
}

export const PageLayout = ({ children }: PageLayoutProps) => {
  return (
    <div className="flex flex-col min-h-screen bg-neuGray text-neuDark font-sans">
      <Navbar />
      <main className="flex-grow pt-16 pb-12">
        {children}
      </main>
      <Footer />
    </div>
  );
};
