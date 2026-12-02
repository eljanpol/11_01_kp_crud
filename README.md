# Система учёта товаров на складе

Курсовой проект: веб-приложение для учёта товаров на складе с авторизацией и CRUD-операциями над товарами, категориями и ячейками хранения.

## Возможности

- Авторизация по логину и паролю (JWT в httpOnly-cookie, пароли хранятся в виде bcrypt-хешей)
- Роли пользователей: `user`, `manager`, `admin`
- Просмотр списка товаров с фильтром по категории и сортировкой по дате добавления
- Добавление товаров (название, категория, описание, ячейка хранения)
- Управление категориями и ячейками хранения
- Перемещение товара в другую ячейку
- Страница «О поставщике» пока в разработке

## Стек

| Часть | Технологии |
|-------|------------|
| Frontend | React 19, TypeScript, Tailwind CSS 4, shadcn/ui (Radix), React Router 7, lucide-react, Bun |
| Backend | Python, FastAPI, Uvicorn, peewee, PyJWT, bcrypt |
| База данных | PostgreSQL 17 (через Docker Compose) |

## Структура проекта

```
.
├── back/
│   ├── core/            # собственные исключения
│   ├── database/        # модели peewee, схемы pydantic, db_init.sql
│   ├── rest_api/        # приложение FastAPI, роутеры, JWT, хеширование
│   │   └── routers/     # product, user, category, storage_cell
│   ├── servises/        # сервисы (авторизация)
│   ├── docker-compose.yml
│   └── requirements.txt
└── front/
    ├── components.json  # настройки shadcn/ui
    └── src/
        ├── App/         # страницы и маршрутизация
        ├── components/  # UI-компоненты
        └── shared/      # общие утилиты
```

## Требования

- [Docker](https://www.docker.com/) и Docker Compose
- [Python](https://www.python.org/) 3.10+
- [Bun](https://bun.sh/)

## Запуск

### 1. База данных

Из корня репозитория:

```bash
docker compose -f back/docker-compose.yml up -d
```

Будет поднят PostgreSQL на `localhost:5432` (пользователь, пароль и база: `postgres`).

### 2. Бэкенд

Все команды выполняются из **корня репозитория**, так как импорты написаны от пакета `back`.

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r back/requirements.txt
```

Создайте таблицы и начальные данные (роли и учётная запись администратора):

```bash
python -m back.database.models
```

Запустите сервер:

```bash
python -m back.rest_api.rest_api
```

API будет доступно на `http://localhost:8000`, интерактивная документация Swagger: `http://localhost:8000/docs`.

### 3. Фронтенд

```bash
cd front
bun install
bun ./src/App/index.html
```

Откройте адрес, который выведет Bun (по умолчанию `http://localhost:3000`).

## Учётная запись по умолчанию

После инициализации базы создаётся администратор:

| Логин | Пароль |
|-------|--------|
| `admin` | `qwerty123` |

> Это данные для разработки. Перед любым реальным использованием смените пароль.

## API

Все эндпоинты, кроме `/login` и регистрации, требуют авторизации.

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/login` | Вход, устанавливает cookie с токеном |
| POST | `/logout` | Выход |
| POST | `/users` | Регистрация пользователя |
| GET | `/users/me` | Текущий пользователь |
| GET | `/users` | Список пользователей (только admin) |
| PATCH | `/users/{user_id}` | Смена роли (только admin) |
| GET | `/products/` | Список товаров |
| GET | `/products/{id}` | Товар по id |
| POST | `/products/` | Создать товар |
| PATCH | `/products/{id}?new_cell=` | Переместить товар в другую ячейку |
| GET | `/category/` | Список категорий |
| GET | `/category/{id}` | Категория по id |
| POST | `/category/` | Создать категорию |
| GET | `/storageCell/` | Список ячеек хранения |
| GET | `/storageCell/{id}` | Ячейка по id |
| POST | `/storageCell/` | Создать ячейку |

## Модель данных

- **Role**: роль пользователя
- **User**: пользователь (логин, хеш пароля, роль)
- **Category**: категория товаров (название, описание)
- **StorageCell**: ячейка хранения
- **Product**: товар (название, категория, описание, ячейка, дата добавления)
- **Warehouse**: склад (название, адрес, ответственный пользователь)
- **Suppliers**: поставщик (название, телефон, email, ИНН)
- **ProductTransportation**: перемещение товара (откуда, куда, дата отправки)

Схема базы в виде SQL: [`back/database/db_init.sql`](back/database/db_init.sql).

## Страницы приложения

| Путь | Страница |
|------|----------|
| `/login` | Вход |
| `/home` | Главная |
| `/products` | Список товаров |
| `/products/new` | Добавление товара |
| `/categories` | Категории |
| `/indevelopment` | Раздел в разработке |
