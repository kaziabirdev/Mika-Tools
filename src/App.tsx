import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import CategoryPage from './pages/CategoryPage';
import ToolPage from './pages/ToolPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/InfoPages';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/category/:slug" element={<CategoryPage />} />
        <Route path="/tools/:slug" element={<ToolPage />} />
        <Route path="*" element={<ToolPage />} />
      </Routes>
    </Layout>
  );
}
