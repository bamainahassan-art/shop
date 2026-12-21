import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { StoreProvider, useStore } from './context/StoreContext.tsx';
import { Layout } from './components/Layout.tsx';
import { WhatsAppOrderModal } from './components/WhatsAppOrderModal.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ProductsPage } from './pages/ProductsPage.tsx';
import { ProductDetailPage } from './pages/ProductDetailPage.tsx';
import { WhatsAppOrderPage } from './pages/WhatsAppOrderPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { GalleryPage } from './pages/GalleryPage.tsx';
import { TestimonialsPage } from './pages/TestimonialsPage.tsx';
import { FaqPage } from './pages/FaqPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';

function RouterOutlet() {
  const { route } = useStore();

  switch (route) {
    case 'about':
      return <AboutPage />;
    case 'products':
      return <ProductsPage />;
    case 'product':
      return <ProductDetailPage />;
    case 'whatsapp-order':
      return <WhatsAppOrderPage />;
    case 'contact':
      return <ContactPage />;
    case 'gallery':
      return <GalleryPage />;
    case 'testimonials':
      return <TestimonialsPage />;
    case 'faq':
      return <FaqPage />;
    case 'admin':
      return <AdminPage />;
    case 'home':
    default:
      return <HomePage />;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <Layout>
          <RouterOutlet />
        </Layout>
        <WhatsAppOrderModal />
      </StoreProvider>
    </ErrorBoundary>
  );
}
