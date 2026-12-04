# Lab 6 — URL Shortener

## Запуск

1. Встановити Docker Desktop і запустити його.
2. Склонувати репозиторій і перейти в теку:

       git clone git@github.com:dashanazaruk/lab6.git
       cd lab6

3. Створити файл `.env` за зразком `.env.sample` і заповнити значення, наприклад:

       DB_HOST=db
       DB_PORT=5432
       DB_USER=student
       DB_PASSWORD=<пароль>
       DB_NAME=shortener
       NODE_DOCKER_PORT=8080
       BASE_URL=http://localhost:8080

4. Запустити:

       docker compose up --build

## Адреси

- Документація API (Swagger UI): http://localhost:8080/docs
- Перевірка стану: http://localhost:8080/health
- API: http://localhost:8080/api/links
- Перехід за коротким посиланням: http://localhost:8080/{code}