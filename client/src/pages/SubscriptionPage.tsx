import { useEffect, useState } from "react";
import { useAuth } from "../lib/auth";
import { api } from "../lib/api";
import { useNavigate } from "react-router-dom";

const SubscriptionPage = () => {
  const { accessToken, user, updateUser } = useAuth();
  const [subscription, setSubscription] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!accessToken) {
      navigate("/login");
      return;
    }
    api.me(accessToken).then((data) => {
      if (data.user) {
        updateUser(data.user);
      }
      setSubscription(data.subscription);
    });
    api.billingHistory(accessToken).then(setHistory);
  }, [accessToken, navigate, updateUser]);

  const handleSubscribe = async () => {
    if (!accessToken) return;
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

  const endDate = subscription?.current_period_end
    ? new Date(subscription.current_period_end).toLocaleDateString("ru-RU")
    : null;

  return (
    <main className="container">
      <section className="card">
        <h2>Подписка</h2>
        <p className="muted">
          Ваш план: <strong>{user?.plan || "free"}</strong>
        </p>
        {user?.uploadsRemaining !== undefined && (
          <p className="muted">
            Осталось загрузок:{" "}
            {user.uploadsRemaining === null ? "без лимита" : user.uploadsRemaining}
          </p>
        )}
        {subscription?.status && (
          <p className="muted">
            Статус: {subscription.status}
            {endDate ? ` · До: ${endDate}` : ""}
          </p>
        )}
        {user?.plan !== "premium" && (
          <>
            <div className="price">$2.99 / месяц</div>
            <button onClick={handleSubscribe} disabled={loading}>
              {loading ? "Перенаправляем..." : "Оформить подписку"}
            </button>
          </>
        )}
      </section>

      <section className="card">
        <h3>История подписок</h3>
        {!history.length && <p className="muted">Нет записей.</p>}
        {history.map((item) => (
          <div key={item.paypal_sub_id} className="admin-row">
            <div>
              <strong>{item.status}</strong>
              <p className="muted">
                {new Date(item.created_at).toLocaleString("ru-RU")}
                {item.current_period_end
                  ? ` · До: ${new Date(item.current_period_end).toLocaleDateString("ru-RU")}`
                  : ""}
              </p>
            </div>
            <div className="muted">{item.paypal_sub_id}</div>
          </div>
        ))}
      </section>
    </main>
  );
};

export default SubscriptionPage;
