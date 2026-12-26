# Expense Tracker

A full-stack expense tracker built to learn relational databases with Prisma and MySQL.

## Live Links
| Service | URL |
|---|---|
| App | https://expense-tracker-two-phi-96.vercel.app/ |
| API base | https://expensetracker-vfvr.onrender.com/api |
| Source | https://github.com/vivekchanne06-web/ExpenseTracker |

> The backend runs on a free plan, so the first request can take up to a minute.

## Features
- Register and login with JWT
- Passwords hashed with bcrypt
- Each user sees and changes only their own expenses
- Add, edit and delete expenses
- Create, assign and delete categories
- Filter by month and category
- Pagination (5 per page)
- Totals per category
- Input validation and central error handling

## Tech Stack
| Layer | Tools |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS v4 |
| Backend | Node.js, Express 5, TypeScript, Zod |
| Auth | JSON Web Tokens, bcryptjs |
| Database | MySQL, Prisma 7 |
| Hosting | Vercel (frontend), Render (API), Railway (database) |

## Architecture
```text
Browser -> Vercel (React) --/api--> Render (Express) -> Prisma -> Railway (MySQL)
```
`frontend/vercel.json` forwards `/api` requests to Render.

## Database Design
| Relation | Type |
|---|---|
| User -> Expense | One-to-many |
| Category -> Expense | One-to-many (optional) |

- Deleting a category keeps its expenses (`ON DELETE SET NULL`).
- Category names and user emails are unique.
- `Expense.createdAt` is indexed.

## Project Structure
```text
ExpenseTracker/
├── frontend/          React app
├── prisma/            schema and migrations
├── src/
│   ├── config/        database connection
│   ├── controller/    request logic
│   ├── middleware/    auth and error handling
│   ├── routes/        API routes
│   ├── validators/    Zod schemas
│   └── app.ts
├── server.ts          entry point
└── prisma7.config.ts
```

## API Reference
All routes except `/auth` need `Authorization: Bearer <token>`.

| Method | Route | Body |
|---|---|---|
| POST | `/api/auth/register` | `email`, `password` (6+ characters) |
| POST | `/api/auth/login` | `email`, `password` |
| GET | `/api/expenses` | none |
| POST | `/api/expenses` | `title`, `amount`, `categoryId?` |
| PATCH | `/api/expenses/:id` | `title?`, `amount?` |
| DELETE | `/api/expenses/:id` | none |
| GET | `/api/expenses/summary` | none |
| POST | `/api/expenses/with-category` | `title`, `amount`, `categoryName` |
| POST | `/api/categories` | `name` |
| DELETE | `/api/categories/:id` | none |

`GET /api/expenses` accepts `page`, `month` (`YYYY-MM`, UTC) and `categoryId`.

### Example
```http
POST /api/expenses
Authorization: Bearer <token>
Content-Type: application/json

{ "title": "Lunch", "amount": 120 }
```

## Run Locally
Needs Node.js 22.12+ and MySQL.

```bash
git clone https://github.com/vivekchanne06-web/ExpenseTracker.git
cd ExpenseTracker
npm install
```

Create `.env`:
```env
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/expenses"
JWT_SECRET="your_long_random_string"
```

```bash
npx prisma migrate deploy
npx prisma generate
npm run dev
```

In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

## Deployment
| Platform | Settings |
|---|---|
| Railway | MySQL with public networking |
| Render build | `npm install && npx prisma generate && npx prisma migrate deploy` |
| Render start | `npx tsx server.ts` |
| Render env | `DATABASE_URL`, `JWT_SECRET` |
| Vercel | Root directory `frontend` |

## What I Learned
- Schema design, migrations and foreign keys
- Transactions, indexes, `GROUP BY` and `EXPLAIN`
- MySQL table names are case-sensitive on Linux

## Future Improvements
- Per-user categories
- Validation for `/with-category`
- Tags and monthly reports

## Author
**Vivek Channe** · [LinkedIn](https://www.linkedin.com/in/vivek-channe/)
