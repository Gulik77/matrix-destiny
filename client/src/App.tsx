import { Navigate, Route, Routes, Link } from "react-router-dom";
import UploadPage from "./pages/UploadPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import HistoryPage from "./pages/HistoryPage";
import AdminPage from "./pages/AdminPage";
import PaywallPage from "./pages/PaywallPage";
import BillingStatusPage from "./pages/BillingStatusPage";
import SubscriptionPage from "./pages/SubscriptionPage";
import AccountPage from "./pages/AccountPage";
import { useAuth } from "./lib/auth";

const Nav = () => {
  const { user, logout } = useAuth();
  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="logo">
          Матрица судьбы
        </Link>
        <nav>
          <Link to="/">Разбор</Link>
          <Link to="/history">История</Link>
          <Link to="/subscription">Подписка</Link>
          <Link to="/account">Аккаунт</Link>
          {user?.role === "admin" && <Link to="/admin">Админ</Link>}
        </nav>
        <div className="nav-auth">
          {user ? (
            <>
              <span className="muted">{user.email}</span>
            </>
          ) : (
            <>
              <Link to="/login" className="ghost">
                Войти
              </Link>
              <Link to="/register" className="ghost">
                Создать аккаунт
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

const App = () => {
  return (
    <>
      <Nav />
      <Routes>
        <Route path="/" element={<UploadPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/paywall" element={<PaywallPage />} />
        <Route path="/billing/:status" element={<BillingStatusPage />} />
        <Route path="/subscription" element={<SubscriptionPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

export default App;
