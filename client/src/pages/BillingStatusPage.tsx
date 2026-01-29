import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

const BillingStatusPage = () => {
  const { status } = useParams();
  const isSuccess = status === "success";
  const location = useLocation();
  const { accessToken, user, updateUser } = useAuth();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isSuccess || !accessToken) return;
    const params = new URLSearchParams(location.search);
    const subscriptionId = params.get("subscription_id");
    if (!subscriptionId) return;

    api
      .confirmSubscription(accessToken, subscriptionId)
      .then((data) => {
        if (data.status === "ACTIVE" && user) {
          updateUser({ ...user, plan: "premium", uploadsUsed: 0 });
          setMessage("Подписка активирована.");
        } else {
          setMessage("Подписка ожидает подтверждения PayPal.");
        }
      })
      .catch(() => setMessage("Не удалось подтвердить подписку."));
  }, [accessToken, isSuccess, location.search, updateUser, user]);

  return (
    <main className="container">
      <section className="card">
        <h2>{isSuccess ? "Оплата успешна" : "Оплата отменена"}</h2>
        <p className="muted">
          {isSuccess
            ? message || "Подписка активируется после подтверждения PayPal."
            : "Вы можете вернуться и попробовать снова."}
        </p>
        <Link to="/" className="ghost">
          Вернуться на главную
        </Link>
      </section>
    </main>
  );
};

export default BillingStatusPage;
