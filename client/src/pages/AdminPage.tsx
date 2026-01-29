import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useNavigate } from "react-router-dom";

type Overview = { users: number; analyses: number };
type UserItem = {
  id: string;
  email: string;
  role: string;
  plan: string;
  uploads_used: number;
  created_at: string;
};
type AnalysisItem = {
  id: string;
  user_id: string;
  type: string;
  aspects: string[];
  created_at: string;
};
type SupportItem = {
  id: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
};

const AdminPage = () => {
  const { accessToken, user } = useAuth();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [analyses, setAnalyses] = useState<AnalysisItem[]>([]);
  const [support, setSupport] = useState<SupportItem[]>([]);
  const navigate = useNavigate();

  const loadData = async () => {
    if (!accessToken) return;
    const [overviewData, usersData, analysesData, supportData] = await Promise.all([
      api.adminOverview(accessToken),
      api.adminUsers(accessToken),
      api.adminAnalyses(accessToken),
      api.adminSupport(accessToken),
    ]);
    setOverview(overviewData);
    setUsers(usersData);
    setAnalyses(analysesData);
    setSupport(supportData);
  };

  useEffect(() => {
    if (!accessToken) {
      navigate("/login");
      return;
    }
    if (user?.role !== "admin") {
      navigate("/");
      return;
    }
    loadData();
  }, [accessToken, navigate, user]);

  const updatePlan = async (id: string, plan: string) => {
    if (!accessToken) return;
    await api.adminUpdatePlan(accessToken, id, plan);
    loadData();
  };

  const resetUploads = async (id: string) => {
    if (!accessToken) return;
    await api.adminResetUploads(accessToken, id);
    loadData();
  };

  return (
    <main className="container">
      <section className="card">
        <h2>Админ‑панель</h2>
        {!overview && <p className="muted">Загрузка...</p>}
        {overview && (
          <div className="grid">
            <div className="stat">
              <h3>{overview.users}</h3>
              <p className="muted">Пользователи</p>
            </div>
            <div className="stat">
              <h3>{overview.analyses}</h3>
              <p className="muted">Разборы</p>
            </div>
          </div>
        )}
      </section>

      <section className="card">
        <h3>Пользователи</h3>
        {!users.length && <p className="muted">Нет данных.</p>}
        {users.map((item) => (
          <div key={item.id} className="admin-row">
            <div>
              <strong>{item.email}</strong>
              <p className="muted">
                План: {item.plan} · Загрузки: {item.uploads_used}
              </p>
            </div>
            <div className="admin-actions">
              <button onClick={() => updatePlan(item.id, "premium")}>
                Premium
              </button>
              <button onClick={() => updatePlan(item.id, "free")}>Free</button>
              <button onClick={() => resetUploads(item.id)}>Сбросить</button>
            </div>
          </div>
        ))}
      </section>

      <section className="card">
        <h3>Последние разборы</h3>
        {!analyses.length && <p className="muted">Нет данных.</p>}
        {analyses.map((item) => (
          <div key={item.id} className="admin-row">
            <div>
              <strong>{item.type}</strong>
              <p className="muted">
                {item.user_id} · {new Date(item.created_at).toLocaleString("ru-RU")}
              </p>
            </div>
            <div className="muted">{item.aspects?.join(", ")}</div>
          </div>
        ))}
      </section>

      <section className="card">
        <h3>Обращения в поддержку</h3>
        {!support.length && <p className="muted">Нет обращений.</p>}
        {support.map((item) => (
          <div key={item.id} className="admin-row">
            <div>
              <strong>{item.subject}</strong>
              <p className="muted">
                {item.email} · {new Date(item.created_at).toLocaleString("ru-RU")}
              </p>
              <p className="muted">{item.message}</p>
            </div>
            <div className="muted">{item.status}</div>
          </div>
        ))}
      </section>
    </main>
  );
};

export default AdminPage;
