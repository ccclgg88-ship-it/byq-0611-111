import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from '@/components/shared/Layout';
import Home from '@/pages/Home';
import Favorites from '@/pages/Favorites';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/favorites" element={<Favorites />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
