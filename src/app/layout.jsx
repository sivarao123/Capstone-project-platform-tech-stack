import './globals.css';

export const metadata = {
  title: 'Capstone prototypes',
  description: 'Five interactive student project prototypes.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-background font-sans text-foreground antialiased">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:m-4 focus:inline-block">
          Skip to content
        </a>
        <main id="main-content" tabIndex={-1}>{children}</main>
      </body>
    </html>
  );
}
