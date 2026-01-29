import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useNavigate } from "react-router-dom";

const HistoryPage = () => {
  const { accessToken } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!accessToken) {
      navigate("/login");
      return;
    }
    api.history(accessToken).then(setItems);
  }, [accessToken, navigate]);

  return (
    <main className="container">
      <section className="card">
        <h2>История разборов</h2>
        {!items.length && <p className="muted">Пока нет сохраненных разборов.</p>}
        {items.map((item) => (
          <div key={item.id} className="result-block">
            <h3>{new Date(item.created_at).toLocaleString("ru-RU")}</h3>
            <p className="muted">{item.report_text?.summary}</p>
            {item.report_text?.sections?.map((section: any) => (
              <div key={section.title} className="section">
                <h4>{section.title}</h4>
                <p>{section.body}</p>
              </div>
            ))}
          </div>
        ))}
      </section>
    </main>
  );
};

export default HistoryPage;
