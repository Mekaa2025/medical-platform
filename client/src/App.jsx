import { Navigate, Route, Routes } from 'react-router-dom'
import { SiteLayout } from '@/components/SiteLayout'
import Home from '@/pages/Home'
import About from '@/pages/About'
import Products from '@/pages/Products'
import ProductDetails from '@/pages/ProductDetails'
import Industries from '@/pages/Industries'
import Quote from '@/pages/Quote'
import Contact from '@/pages/Contact'
import NotFound from '@/pages/NotFound'
import AdminLogin from '@/pages/admin/AdminLogin'
import AdminDashboard from '@/pages/admin/AdminDashboard'

export default function App() {
  return <Routes>
    <Route element={<SiteLayout />}>
      <Route index element={<Home />} />
      <Route path="about" element={<About />} />
      <Route path="products" element={<Products />} />
      <Route path="products/:slug" element={<ProductDetails />} />
      <Route path="industries" element={<Industries />} />
      <Route path="quote" element={<Quote />} />
      <Route path="contact" element={<Contact />} />
      <Route path="*" element={<NotFound />} />
    </Route>
    <Route path="/admin/login" element={<AdminLogin />} />
    <Route path="/admin" element={<AdminDashboard />} />
    <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
  </Routes>
}
