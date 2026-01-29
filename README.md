# Матрица судьбы — сервис

## Локальный запуск

### База данных
- Создайте Postgres и примените схему: `server/src/db/schema.sql`.

### Сервер
```
cd server
cp .env.example .env
npm install
npm run dev
```

### Клиент
```
cd client
cp .env.example .env
npm install
npm run dev
```

## Render деплой (кратко)
- Создайте Postgres в Render.
- `server` как Web Service:
  - Build: `npm install && npm run build`
  - Start: `npm run start`
  - env: `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `OPENAI_API_KEY`,
    `GOOGLE_APPLICATION_CREDENTIALS`, `PAYPAL_*`, `STATIC_BASE_URL`, `S3_*`
- `client` как Static Site:
  - Build: `npm install && npm run build`
  - Publish directory: `dist`
  - env: `VITE_API_BASE` = URL сервера

## PayPal
- Настройте Webhook и укажите `PAYPAL_WEBHOOK_ID`.
- Return URL и Cancel URL должны совпадать с `PAYPAL_RETURN_URL` и `PAYPAL_CANCEL_URL`.

## S3
- Для хранения изображений в S3 заполните `S3_*` и `S3_PUBLIC_BASE_URL`.
- При необходимости публичного доступа используйте `S3_ACL=public-read` или политику бакета.
- Если `S3_*` не заполнены, используется локальная папка `server/uploads`.
# matrix-destiny
