import { Routes, Route, Navigate } from 'react-router-dom'
import UserLayout from './components/layout/UserLayout'
import AdminLayout from './components/layout/AdminLayout'
import RequireAdmin from './components/common/RequireAdmin'

import Home from './pages/user/Home'
import Categories from './pages/user/Categories'
import MedicineListing from './pages/user/MedicineListing'
import MedicineDetail from './pages/user/MedicineDetail'
import Cart from './pages/user/Cart'
import Checkout from './pages/user/Checkout'
import Login from './pages/user/Login'
import Signup from './pages/user/Signup'
import OrderConfirmation from './pages/user/OrderConfirmation'
import ForgotPassword from './pages/user/ForgotPassword'
import ResetPassword from './pages/user/ResetPassword'
import Account from './pages/user/Account'
import Wishlist from './pages/user/Wishlist'
import About from './pages/user/About'
import Contact from './pages/user/Contact'

import AdminLogin from './pages/admin/AdminLogin'
import Dashboard from './pages/admin/Dashboard'
import Medicines from './pages/admin/Medicines'
import AdminCategories from './pages/admin/Categories'
import Orders from './pages/admin/Orders'
import Customers from './pages/admin/Customers'
import Inventory from './pages/admin/Inventory'
import Coupons from './pages/admin/Coupons'
import Reports from './pages/admin/Reports'
import Settings from './pages/admin/Settings'
import ExportSales from './pages/admin/ExportSales'

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'National Pharma',
  url: 'https://nationalpharma360.com',
}

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'Pharmacy',
  name: 'National Pharma',
  image: 'https://nationalpharma360.com/favicon.png',
  '@id': 'https://nationalpharma360.com',
  url: 'https://nationalpharma360.com',
  telephone: '+91-9916494513',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '182/8 Brookfield Circle, Singena Agrahara',
    addressLocality: 'Electronic City, Bangalore',
    postalCode: '560100',
    addressCountry: 'IN',
  },
  openingHours: 'Mo-Su 08:00-22:00',
}

export default function App() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(websiteSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(localBusinessSchema)}</script>
      <Routes>
      <Route element={<UserLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/medicines" element={<MedicineListing />} />
        <Route path="/medicines/:id" element={<MedicineDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/account" element={<Account />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="medicines" element={<Medicines />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="orders" element={<Orders />} />
        <Route path="customers" element={<Customers />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="coupons" element={<Coupons />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
        <Route path="export-sales" element={<ExportSales />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    
    </>
  )
}