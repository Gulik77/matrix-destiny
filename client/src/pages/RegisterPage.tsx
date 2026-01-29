import { useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useNavigate } from "react-router-dom";

const RegisterPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const data = await api.register(email, password);
    if (data.error) {
      setError(data.error);
      return;
    }
    setSession({ user: data.user, accessToken: data.accessToken });
    navigate("/");
  };

  return (
    <main className="container auth">
      <section className="card">
        <h2>Регистрация</h2>
        <form onSubmit={handleSubmit} className="form">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {error && <p className="error">{error}</p>}
          <button type="submit">Создать аккаунт</button>
        </form>
      </section>
    </main>
  );
};

export default RegisterPage;
