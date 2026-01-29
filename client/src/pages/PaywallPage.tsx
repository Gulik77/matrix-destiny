import { useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useNavigate } from "react-router-dom";

const PaywallPage = () => {
  const { accessToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubscribe = async () => {
    if (!accessToken) {
      navigate("/login");
      return;
    }
    setLoading(true);
    try {
      const data = await api.createSubscription(accessToken);
      const approveLink = data?.links?.find((link: any) => link.rel === "approve");
      if (approveLink?.href) {
        window.location.href = approveLink.href;
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container">
      <section className="card">
        <h2>Премиум доступ</h2>
        <p className="muted">
          Вы использовали все 3 бесплатные загрузки. Подписка открывает
          неограниченный доступ к загрузке фото и полным разборам.
        </p>
        <div className="price">$2.99 / месяц</div>
        <button onClick={handleSubscribe} disabled={loading}>
          {loading ? "Перенаправляем..." : "Оформить подписку"}
        </button>
      </section>
    </main>
  );
};

export default PaywallPage;
