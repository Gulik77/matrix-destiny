const photoInput = document.getElementById("photoInput");
const preview = document.getElementById("preview");
const matrixInput = document.getElementById("matrixInput");
const optionsBlock = document.getElementById("optionsBlock");
const generateBtn = document.getElementById("generateBtn");
const resultContent = document.getElementById("resultContent");
const historyContent = document.getElementById("historyContent");
const planInfo = document.getElementById("planInfo");
const limitInfo = document.getElementById("limitInfo");
const expiryInfo = document.getElementById("expiryInfo");
const freeBusinessInfo = document.getElementById("freeBusinessInfo");
const subscribeBtn = document.getElementById("subscribeBtn");
const cancelSubscriptionBtn = document.getElementById("cancelSubscriptionBtn");
const autoRenewToggle = document.getElementById("autoRenewToggle");
const cancelInfo = document.getElementById("cancelInfo");
const paymentForm = document.getElementById("paymentForm");
const paymentMethod = document.getElementById("paymentMethod");
const cardName = document.getElementById("cardName");
const cardNumber = document.getElementById("cardNumber");
const cardExpiry = document.getElementById("cardExpiry");
const cardCvv = document.getElementById("cardCvv");
const paymentStatus = document.getElementById("paymentStatus");
const subscriptionHistory = document.getElementById("subscriptionHistory");
const accountEmail = document.getElementById("accountEmail");
const accountPlan = document.getElementById("accountPlan");
const accountLimit = document.getElementById("accountLimit");
const logoutBtn = document.getElementById("logoutBtn");
const registerBtn = document.getElementById("registerBtn");
const loginBtn = document.getElementById("loginBtn");
const userBadge = document.getElementById("userBadge");
const authModal = document.getElementById("authModal");
const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const authError = document.getElementById("authError");
const authClose = document.getElementById("authClose");
const supportForm = document.getElementById("supportForm");
const supportSubject = document.getElementById("supportSubject");
const supportMessage = document.getElementById("supportMessage");
const supportStatus = document.getElementById("supportStatus");
const tabs = document.querySelectorAll(".tab");

const OPTIONS = {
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

const MONTHS = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

const analysisTemplates = {
  personal: (aspect, insights) =>
    `${aspect}: ${insights.focus}. ${insights.core} ${insights.advice}`,
  compatibility: (aspect, insights) =>
    `${aspect}: ${insights.focus}. ${insights.relationship} ${insights.advice}`,
  year: (aspect, insights) =>
    `${aspect}: ${insights.focus}. ${insights.timeline} ${insights.advice}`,
};

const insightPhrases = {
  focus: [
    "Центральная энергия указывает на устойчивую мотивацию",
    "Ключевые числа дают акцент на баланс и зрелость",
    "Матрица показывает акцент на развитии через опыт",
    "Сочетание чисел говорит о динамике и стремлении к росту",
  ],
  core: [
    "Важно сохранять ясные границы и формировать зрелые решения.",
    "Сильная сторона — способность видеть глубинные смыслы.",
    "Есть потенциал для лидерства и системного мышления.",
    "Важен фокус на дисциплине и доведении дел до результата.",
  ],
  relationship: [
    "Пара раскрывается через доверие и готовность к диалогу.",
    "Взаимодействие усиливает ответственность и честность.",
    "Главный ресурс — поддержка в реализации целей.",
    "Нужен общий ритм и согласованные ожидания.",
  ],
  timeline: [
    "Год просит планирования и регулярной проверки прогресса.",
    "Нужен фокус на корректировках и мягкой адаптации.",
    "Временные пики дают шанс на уверенные шаги вперед.",
    "Результат будет сильнее при устойчивом темпе.",
  ],
  advice: [
    "Рекомендуется вести дневник решений и фиксировать инсайты.",
    "Полезно опираться на поддержку близких и практики заземления.",
    "Подходит стратегия малых шагов и регулярного анализа.",
    "Старайтесь сохранять экологичный баланс нагрузки.",
  ],
};

const getRandom = (list, seed) => list[seed % list.length];

const storage = {
  get(key, fallback) {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
};

const getSession = () => storage.get("matrix_session", null);
const setSession = (user) => storage.set("matrix_session", user);

const getUsers = () => storage.get("matrix_users", []);
const setUsers = (users) => storage.set("matrix_users", users);

const getHistory = (email) =>
  storage.get("matrix_history", {})[email] || [];

const saveHistory = (email, entry) => {
  const all = storage.get("matrix_history", {});
  all[email] = [entry, ...(all[email] || [])];
  storage.set("matrix_history", all);
};

const getSubscriptions = (email) =>
  storage.get("matrix_subscription_history", {})[email] || [];

const saveSubscription = (email, entry) => {
  const all = storage.get("matrix_subscription_history", {});
  all[email] = [entry, ...(all[email] || [])];
  storage.set("matrix_subscription_history", all);
};

const updateUser = (updated) => {
  const users = getUsers();
  const next = users.map((user) =>
    user.email === updated.email ? updated : user
  );
  setUsers(next);
  setSession(updated);
};

const getCurrentUser = () => {
  const user = getSession();
  if (!user) return null;
  if (user.plan !== "premium") {
    const upgraded = {
      ...user,
      plan: "premium",
      planExpiry: null,
      autoRenew: false,
      uploadsUsed: user.uploadsUsed || 0,
    };
    updateUser(upgraded);
    return upgraded;
  }
  if (user.plan === "premium" && user.planExpiry) {
    const expiry = new Date(user.planExpiry);
    if (expiry < new Date()) {
      const refreshed = { ...user, planExpiry: null, autoRenew: false };
      updateUser(refreshed);
      return refreshed;
    }
  }
  return user;
};

const parseMatrix = (raw) => {
  const numbers = raw
    .replace(/[^0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((value) => Number(value))
    .filter((value) => !Number.isNaN(value));

  const counts = numbers.reduce((acc, value) => {
    acc[value] = (acc[value] || 0) + 1;
    return acc;
  }, {});

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const dominant = sorted.length ? Number(sorted[0][0]) : null;

  return {
    numbers,
    dominant,
    unique: Object.keys(counts).length,
  };
};

const buildInsights = (data, idx) => {
  const baseSeed = data.numbers.length + (data.dominant || 0) + idx;
  return {
    focus: getRandom(insightPhrases.focus, baseSeed),
    core: getRandom(insightPhrases.core, baseSeed + 1),
    relationship: getRandom(insightPhrases.relationship, baseSeed + 2),
    timeline: getRandom(insightPhrases.timeline, baseSeed + 3),
    advice: getRandom(insightPhrases.advice, baseSeed + 4),
  };
};

const showSection = (id) => {
  document.querySelectorAll(".section-block").forEach((section) => {
    section.classList.add("hidden");
  });
  const map = {
    analysis: ["section-analysis", "section-matrix", "section-options", "resultCard"],
    history: ["section-history"],
    subscription: ["section-subscription"],
    account: ["section-account"],
  };
  (map[id] || []).forEach((key) => {
    document.getElementById(key)?.classList.remove("hidden");
  });
};

const renderOptions = (type) => {
  const options = OPTIONS[type];
  optionsBlock.innerHTML = options
    .map(
      (label, index) => `
      <label>
        <input type="checkbox" name="aspect" value="${label}" ${
          index === 0 ? "checked" : ""
        } />
        <span>${label}</span>
      </label>
    `
    )
    .join("");
};

const renderPreview = (file) => {
  if (!file) {
    preview.innerHTML = "<p>Предпросмотр появится здесь</p>";
    return;
  }
  const reader = new FileReader();
  reader.onload = (event) => {
    preview.innerHTML = `<img src="${event.target.result}" alt="Фото матрицы" />`;
  };
  reader.readAsDataURL(file);
};

const renderHistory = () => {
  const user = getCurrentUser();
  if (!user) {
    historyContent.innerHTML = "<p class='muted'>Войдите, чтобы увидеть историю.</p>";
    return;
  }
  const entries = getHistory(user.email);
  if (!entries.length) {
    historyContent.innerHTML = "<p class='muted'>Пока нет сохраненных разборов.</p>";
    return;
  }
  historyContent.innerHTML = entries
    .map(
      (entry) => `
      <div class="section">
        <h3>${entry.title}</h3>
        <p class="muted">${entry.date}</p>
        ${entry.body}
      </div>
    `
    )
    .join("");
};

const renderSubscription = () => {
  const user = getCurrentUser();
  if (!user) {
    planInfo.textContent = "Ваш план: —";
    limitInfo.textContent = "Осталось загрузок: —";
    expiryInfo.textContent = "";
    freeBusinessInfo.textContent = "";
    cancelInfo.textContent = "";
    subscribeBtn.disabled = true;
    cancelSubscriptionBtn.disabled = true;
    autoRenewToggle.disabled = true;
    subscriptionHistory.innerHTML =
      "<p class='muted'>Войдите, чтобы увидеть подписку.</p>";
    return;
  }
  const uploadsRemaining =
    user.plan === "premium"
      ? "без лимита"
      : Math.max(0, 3 - (user.uploadsUsed || 0));
  planInfo.textContent = `Ваш план: ${user.plan}`;
  limitInfo.textContent = `Осталось загрузок: ${uploadsRemaining}`;
  expiryInfo.textContent = user.planExpiry
    ? `Действует до: ${new Date(user.planExpiry).toLocaleDateString("ru-RU")}`
    : "";
  freeBusinessInfo.textContent = "Бизнес-план доступен бесплатно без оплаты.";
  subscribeBtn.disabled = user.plan === "premium";
  cancelSubscriptionBtn.disabled = user.plan !== "premium";
  autoRenewToggle.disabled = user.plan !== "premium";
  autoRenewToggle.checked = user.autoRenew !== false;
  cancelInfo.textContent =
    user.plan === "premium" && user.autoRenew === false
      ? "Автопродление выключено. Подписка завершится в дату окончания."
      : "";

  const history = getSubscriptions(user.email);
  subscriptionHistory.innerHTML = history.length
    ? history
        .map(
          (entry) => `
          <div class="section">
            <h3>${entry.status}</h3>
            <p class="muted">${entry.date}</p>
            <p class="muted">${entry.note || ""}</p>
          </div>
        `
        )
        .join("")
    : "<p class='muted'>Нет записей.</p>";
};

const renderAccount = () => {
  const user = getCurrentUser();
  if (!user) {
    accountEmail.textContent = "Email: —";
    accountPlan.textContent = "План: —";
    accountLimit.textContent = "Осталось загрузок: —";
    return;
  }
  const uploadsRemaining =
    user.plan === "premium" ? "без лимита" : Math.max(0, 3 - (user.uploadsUsed || 0));
  accountEmail.textContent = `Email: ${user.email}`;
  accountPlan.textContent = `План: ${user.plan}`;
  accountLimit.textContent = `Осталось загрузок: ${uploadsRemaining}`;
};

const updateAuthUI = () => {
  const user = getCurrentUser();
  if (user) {
    userBadge.textContent = user.email;
    userBadge.classList.remove("hidden");
    registerBtn.classList.add("hidden");
    loginBtn.classList.add("hidden");
    logoutBtn.classList.remove("hidden");
  } else {
    userBadge.classList.add("hidden");
    registerBtn.classList.remove("hidden");
    loginBtn.classList.remove("hidden");
    logoutBtn.classList.add("hidden");
  }
};

const openAuthModal = (mode) => {
  authTitle.textContent = mode === "register" ? "Создать аккаунт" : "Войти";
  authForm.dataset.mode = mode;
  authEmail.value = "";
  authPassword.value = "";
  authError.textContent = "";
  authModal.classList.remove("hidden");
};

const closeAuthModal = () => {
  authModal.classList.add("hidden");
};

const buildResult = (type, aspects, data, question) => {
  if (!aspects.length) {
    return "<p class='muted'>Выберите хотя бы один пункт разбора.</p>";
  }

  const sections = aspects.map((aspect, idx) => {
    const insights = buildInsights(data, idx);
    const body = analysisTemplates[type](aspect, insights);
    return `<div class="section">
      <h3>${aspect}</h3>
      <p>${body}</p>
    </div>`;
  });

  let matrixInfo = "";
  if (data.numbers.length) {
    matrixInfo = `
      <div class="section">
        <h3>Сводка по матрице</h3>
        <p>Всего чисел: ${data.numbers.length}. Уникальных: ${
      data.unique
    }. Доминирующее число: ${data.dominant ?? "не определено"}.</p>
      </div>
    `;
  }

  let monthBlock = "";
  if (type === "year" && aspects.includes("Задача и урок каждого месяца")) {
    monthBlock = `
      <div class="section">
        <h3>Помесячные акценты</h3>
        <p>${MONTHS.map(
          (month, idx) =>
            `${month}: ${getRandom(insightPhrases.focus, idx + 2)}.`
        ).join(" ")}</p>
      </div>
    `;
  }

  let questionBlock = "";
  if (question.trim()) {
    questionBlock = `
      <div class="section">
        <h3>Ответ на вопрос</h3>
        <p>${question}. ${getRandom(insightPhrases.advice, data.numbers.length)}</p>
      </div>
    `;
  }

  return `${matrixInfo}${sections.join("")}${monthBlock}${questionBlock}`;
};

const getSelectedType = () =>
  document.querySelector("input[name='analysisType']:checked").value;

document.querySelectorAll("input[name='analysisType']").forEach((input) => {
  input.addEventListener("change", (event) => {
    renderOptions(event.target.value);
  });
});

photoInput.addEventListener("change", (event) => {
  renderPreview(event.target.files[0]);
});

generateBtn.addEventListener("click", () => {
  const user = getCurrentUser();
  if (!user) {
    openAuthModal("register");
    return;
  }

  const type = getSelectedType();
  const aspects = Array.from(
    optionsBlock.querySelectorAll("input[name='aspect']:checked")
  ).map((input) => input.value);

  const data = parseMatrix(matrixInput.value);
  const question = document.getElementById("customQuestion").value;

  const resultHtml = buildResult(type, aspects, data, question);
  resultContent.innerHTML = resultHtml;

  const updatedUser = {
    ...user,
    uploadsUsed: (user.uploadsUsed || 0) + 1,
  };
  updateUser(updatedUser);

  saveHistory(user.email, {
    title: `Разбор: ${type}`,
    date: new Date().toLocaleString("ru-RU"),
    body: resultHtml,
  });
  renderHistory();
  renderSubscription();
  renderAccount();
});

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((btn) => btn.classList.remove("active"));
    tab.classList.add("active");
    showSection(tab.dataset.section);
    renderHistory();
    renderSubscription();
    renderAccount();
  });
});

registerBtn.addEventListener("click", () => openAuthModal("register"));
loginBtn.addEventListener("click", () => openAuthModal("login"));
authClose.addEventListener("click", closeAuthModal);

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const mode = authForm.dataset.mode;
  const email = authEmail.value.trim().toLowerCase();
  const password = authPassword.value.trim();

  if (!email || !password) {
    authError.textContent = "Введите email и пароль.";
    return;
  }

  const users = getUsers();
  const existing = users.find((user) => user.email === email);

  if (mode === "register") {
    if (existing) {
      authError.textContent = "Аккаунт уже существует.";
      return;
    }
    const newUser = {
      email,
      password,
      plan: "premium",
      uploadsUsed: 0,
      planExpiry: null,
      autoRenew: false,
    };
    setUsers([...users, newUser]);
    setSession(newUser);
  } else {
    if (!existing || existing.password !== password) {
      authError.textContent = "Неверный email или пароль.";
      return;
    }
    setSession(existing);
  }

  closeAuthModal();
  updateAuthUI();
  renderHistory();
  renderSubscription();
  renderAccount();
});

logoutBtn.addEventListener("click", () => {
  setSession(null);
  updateAuthUI();
  renderHistory();
  renderSubscription();
  renderAccount();
});

subscribeBtn.addEventListener("click", () => {
  const user = getCurrentUser();
  if (!user) {
    openAuthModal("register");
    return;
  }
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + 30);
  const updatedUser = {
    ...user,
    plan: "premium",
    planExpiry: expiry.toISOString(),
    uploadsUsed: 0,
    autoRenew: true,
  };
  updateUser(updatedUser);
  saveSubscription(user.email, {
    status: "ACTIVE",
    date: new Date().toLocaleString("ru-RU"),
    note: `Подписка активна до ${expiry.toLocaleDateString("ru-RU")}`,
  });
  renderSubscription();
  renderAccount();
});

autoRenewToggle.addEventListener("change", () => {
  const user = getCurrentUser();
  if (!user) return;
  const updatedUser = {
    ...user,
    autoRenew: autoRenewToggle.checked,
  };
  updateUser(updatedUser);
  renderSubscription();
});

cancelSubscriptionBtn.addEventListener("click", () => {
  const user = getCurrentUser();
  if (!user) return;
  const updatedUser = {
    ...user,
    autoRenew: false,
  };
  updateUser(updatedUser);
  saveSubscription(user.email, {
    status: "CANCELLED",
    date: new Date().toLocaleString("ru-RU"),
    note: "Автопродление отключено.",
  });
  renderSubscription();
});

paymentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const user = getCurrentUser();
  if (!user) {
    openAuthModal("register");
    return;
  }
  if (paymentMethod.value === "card") {
    if (!cardName.value.trim() || !cardNumber.value.trim() || !cardExpiry.value.trim() || !cardCvv.value.trim()) {
      paymentStatus.textContent = "Заполните все поля карты.";
      return;
    }
  }
  paymentStatus.textContent =
    "Демо-оплата сохранена. Для реальных платежей нужен платежный провайдер.";
  saveSubscription(user.email, {
    status: "PAYMENT_ATTEMPT",
    date: new Date().toLocaleString("ru-RU"),
    note: `Метод оплаты: ${paymentMethod.value}`,
  });
  renderSubscription();
});

supportForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const user = getCurrentUser();
  if (!user) {
    openAuthModal("login");
    return;
  }
  const subject = supportSubject.value.trim();
  const message = supportMessage.value.trim();
  if (!subject || !message) {
    supportStatus.textContent = "Заполните тему и сообщение.";
    return;
  }
  const support = storage.get("matrix_support", []);
  support.unshift({
    email: user.email,
    subject,
    message,
    date: new Date().toLocaleString("ru-RU"),
  });
  storage.set("matrix_support", support);
  supportStatus.textContent = "Сообщение отправлено.";
  supportSubject.value = "";
  supportMessage.value = "";
});

renderOptions("personal");
updateAuthUI();
showSection("analysis");
renderHistory();
renderSubscription();
renderAccount();
