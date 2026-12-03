import './globals.css';
import Providers from '@/components/providers';
import { Navbar } from '@/components/navbar';
import { getCurrentUser } from '@/lib/auth';

export const metadata = {
  title: 'CapstoneHub | Capstone Project Management',
  description:
    'Full-stack platform for final-year and industry capstone project lifecycle management.',
};

export default async function RootLayout({ children }) {
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <a
          href="#main-content"
          className="sr-only rounded-xl bg-stone-950 px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
        >
          Skip to content
        </a>
        <Providers>
          <div className="flex min-h-dvh flex-col">
            <Navbar user={user} />
            <main id="main-content" tabIndex={-1} className="flex-1">
              {children}
            </main>
            <footer className="border-t border-stone-200 bg-white/70">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 sm:px-6 lg:px-8">
                <p className="text-sm font-semibold text-stone-950">CapstoneHub</p>
                <p className="text-sm text-stone-600">Capstone project management</p>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
