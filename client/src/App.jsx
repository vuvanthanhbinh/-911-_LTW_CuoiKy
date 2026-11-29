import { lazy, Suspense } from 'react';
import { Provider } from 'react-redux';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Loading from './components/Loading.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SettingsProvider } from './context/SettingsContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { store } from './store/index.js';

// Mỗi trang là một chunk riêng, chỉ tải khi vào trang (tăng tốc lần mở đầu)
const LoginPage = lazy(() => import('./pages/auth/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage.jsx'));
const CatalogPage = lazy(() => import('./pages/catalog/CatalogPage.jsx'));
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage.jsx'));
const ProductsPage = lazy(() => import('./pages/products/ProductsPage.jsx'));
const ProductDetailPage = lazy(() => import('./pages/products/ProductDetailPage.jsx'));
const CategoriesPage = lazy(() => import('./pages/categories/CategoriesPage.jsx'));
const OrdersPage = lazy(() => import('./pages/orders/OrdersPage.jsx'));
const OrderCreatePage = lazy(() => import('./pages/orders/OrderCreatePage.jsx'));
const OrderDetailPage = lazy(() => import('./pages/orders/OrderDetailPage.jsx'));
const CustomersPage = lazy(() => import('./pages/customers/CustomersPage.jsx'));
const CustomerDetailPage = lazy(() => import('./pages/customers/CustomerDetailPage.jsx'));
const AnalyticsPage = lazy(() => import('./pages/analytics/AnalyticsPage.jsx'));
const UsersPage = lazy(() => import('./pages/users/UsersPage.jsx'));
const SettingsPage = lazy(() => import('./pages/settings/SettingsPage.jsx'));
const ForbiddenPage = lazy(() => import('./pages/errors/ForbiddenPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/errors/NotFoundPage.jsx'));

export default function App() {
  return (
    <SettingsProvider><ToastProvider><AuthProvider><Provider store={store}>
      <Suspense fallback={<div className="p-8"><Loading /></div>}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:id" element={<ProductDetailPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/orders/new" element={<OrderCreatePage />} />
              <Route path="/orders/:id" element={<OrderDetailPage />} />
              <Route path="/customers" element={<CustomersPage />} />
              <Route path="/customers/:id" element={<CustomerDetailPage />} />
              <Route element={<ProtectedRoute roles={['admin']} />}>
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
              <Route path="/403" element={<ForbiddenPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </Provider></AuthProvider></ToastProvider></SettingsProvider>
  );
}
