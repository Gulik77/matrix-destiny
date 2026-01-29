import { useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useNavigate } from "react-router-dom";

const OPTIONS: Record<string, string[]> = {
  personal: [
    "Предназначение",
    "Кармический хвост",
    "Финансы",
    "Любовь и отношения",
    "Родовые программы",
    "Сильные и слабые стороны души",
  ],
  compatibility: [
    "Зачем вы встретились",
    "Кармические уроки пары",
    "Точки конфликтов",
    "Потенциал отношений",
    "Перспективы союза",
    "Как гармонизировать связь",
  ],
  year: [
    "Главная энергия года",
    "Задача и урок каждого месяца",
    "Финансы, работа, возможности",
    "Любовь и отношения",
    "Периоды силы и напряжения",
    "Рекомендации, как пройти год максимально экологично",
  ],
};

const UploadPage = () => {
  const { user, accessToken } = useAuth();
  const [type, setType] = useState("personal");
  const [aspects, setAspects] = useState<string[]>([OPTIONS.personal[0]]);
  const [question, setQuestion] = useState("");
  const [matrix, setMatrix] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const isPremium = user?.plan === "premium";

  const handleAspectToggle = (label: string) => {
    setAspects((prev) =>
      prev.includes(label)
        ? prev.filter((item) => item !== label)
        : [...prev, label]
    );
  };

  const parseNumbers = (raw: string) =>
    raw
      .replace(/[^0-9\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean)
      .map((value) => Number(value))
      .filter((value) => !Number.isNaN(value));

  const handleUpload = async () => {
    if (!accessToken) {
      navigate("/login");
      return;
    }
    if (!files.length) return;

    setLoading(true);
    try {
      const numbers = parseNumbers(matrix);
      const results = [];

      for (const file of files) {
        const uploadRes = await api.upload(accessToken, file);
        if (uploadRes.error === "Upload limit reached") {
          navigate("/paywall");
          return;
        }
        if (!uploadRes.filePath) {
          throw new Error(uploadRes.error || "Upload failed");
        }

        const analysisRes = await api.analyze(accessToken, {
          imagePath: uploadRes.filePath,
          imageKey: uploadRes.imageKey,
          imageUrl: uploadRes.imageUrl,
          type,
          aspects,
          question,
          numbers,
        });
        results.push(analysisRes.analysis || analysisRes);
      }

      setResult(results);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container">
      <section className="hero-card">
        <h1>Матрица судьбы</h1>
        <p className="muted">
          Загрузите фото матрицы и получите полный ИИ‑разбор по выбранным
          аспектам.
        </p>
      </section>

      <section className="card">
        <h2>1. Загрузите фото</h2>
        <input
          type="file"
          accept="image/*"
          multiple={isPremium}
          onChange={(event) =>
            setFiles(event.target.files ? Array.from(event.target.files) : [])
          }
        />
        {!isPremium && (
          <p className="muted">
            Бесплатный тариф: до 3 загрузок. Premium — без лимита.
          </p>
        )}
      </section>

      <section className="card">
        <h2>2. Данные матрицы</h2>
        <textarea
          rows={4}
          value={matrix}
          onChange={(event) => setMatrix(event.target.value)}
          placeholder="Вставьте числа матрицы (если хотите точнее)"
        />
      </section>

      <section className="card">
        <h2>3. Тип разбора</h2>
        <div className="grid">
          {Object.keys(OPTIONS).map((key) => (
            <label key={key} className="option">
              <input
                type="radio"
                name="analysisType"
                value={key}
                checked={type === key}
                onChange={() => {
                  setType(key);
                  setAspects([OPTIONS[key][0]]);
                }}
              />
              <span>{key === "personal" ? "Персональный" : key === "year" ? "На год" : "Совместимость"}</span>
            </label>
          ))}
        </div>

        <div className="options">
          {OPTIONS[type].map((label) => (
            <label key={label}>
              <input
                type="checkbox"
                checked={aspects.includes(label)}
                onChange={() => handleAspectToggle(label)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <label className="field">
          <span>Дополнительный вопрос</span>
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Например: как усилить финансы?"
          />
        </label>

        <button onClick={handleUpload} disabled={loading}>
          {loading ? "Формируем разбор..." : "Сформировать разбор"}
        </button>
      </section>

      <section className="card result">
        <h2>Результат</h2>
        {!result && <p className="muted">Здесь появится отчет.</p>}
        {Array.isArray(result) &&
          result.map((analysis, index) => (
            <div key={index} className="result-block">
              <h3>Разбор {index + 1}</h3>
              <p className="muted">{analysis.summary}</p>
              {analysis.sections?.map((section: any) => (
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

export default UploadPage;
