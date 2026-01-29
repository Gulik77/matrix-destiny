import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { useState } from "react";
import { api } from "../lib/api";

const AccountPage = () => {
  const { user, logout, accessToken } = useAuth();
  const navigate = useNavigate();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  if (!accessToken) {
    navigate("/login");
    return null;
  }

  return (
    <main className="container">
      <section className="card">
        <h2>Мой аккаунт</h2>
        <p className="muted">Email: {user?.email}</p>
        <p className="muted">План: {user?.plan}</p>
        {user?.uploadsRemaining !== undefined && (
          <p className="muted">
            Осталось загрузок:{" "}
            {user.uploadsRemaining === null ? "без лимита" : user.uploadsRemaining}
          </p>
        )}
      </section>

      <section className="card">
        <h3>FAQ</h3>
        <div className="faq">
          <div>
            <strong>Почему нужен вход?</strong>
            <p className="muted">
              История разборов и подписка сохраняются только в аккаунте.
            </p>
          </div>
          <div>
            <strong>Что делать, если OCR ошибся?</strong>
            <p className="muted">
              Введите числа вручную в форме, чтобы повысить точность.
            </p>
          </div>
          <div>
            <strong>Как работает лимит 3 загрузки?</strong>
            <p className="muted">
              Бесплатно доступно 3 загрузки, затем нужна подписка.
            </p>
          </div>
        </div>
      </section>

      <section className="card">
        <h3>Поддержка</h3>
        <form
          className="form"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!accessToken) return;
            setStatus(null);
            const res = await api.support(accessToken, { subject, message });
            if (res.error) {
              setStatus("Ошибка отправки.");
              return;
            }
            setStatus("Сообщение отправлено.");
            setSubject("");
            setMessage("");
          }}
        >
          <input
            type="text"
            placeholder="Тема"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />
          <textarea
            rows={4}
            placeholder="Ваш вопрос или проблема"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          {status && <p className="muted">{status}</p>}
          <button type="submit">Отправить</button>
        </form>
      </section>

      <section className="card">
        <h3>Безопасность</h3>
        <ul className="security-list">
          <li>Используйте уникальный пароль для аккаунта.</li>
          <li>Не передавайте доступ третьим лицам.</li>
          <li>Проверяйте, что вход выполнен только с ваших устройств.</li>
        </ul>
      </section>

      <section className="card bottom-actions">
        <button onClick={logout}>Выйти из аккаунта</button>
      </section>
    </main>
  );
};

export default AccountPage;
