# Munkatárs beosztás kezelő
---
## 1. Szükségletek
* [Node.js](https://nodejs.org/en)
* [npm](https://www.npmjs.com/)
* [PostgreSQL](https://www.postgresql.org/)

## 2. Telepítés

Töltsd le a repot ZIP-ként **(Code -> Download ZIP)**, csomagold ki, 
Hozz létre egy .env fájlt a projekt gyökér mappájban a .env.example fájl alapján, majd futtasd a projekt mappájában CMD segítségével az alábbi parancsokat:

```bash
npm install

cd client
npm install
cd ..

cd server
npm install
cd ..

npx prisma db push

```

## 3. Admin fiók létrehozása
Alapból üres az adatbázis és nincs nyílvános regisztráció, ezért az admin felhasználó létrehozásához generálj egy Argon2 hash-t az alábbi parancs segítségével.

```bash
cd server
node -e "import('argon2').then(a => a.hash('Admin123!')).then(console.log)"
cd ..
```

Majd hozd létre a felhasználót az PostgreSQL adatbázisban. A <HASH> helyére az előbb generált értéket másold.

```sql
INSERT INTO users (username, last_name, first_name, email, password_hash, role)
VALUES ('admin', 'Admin', 'Felhasználó', 'admin@example.com', '<HASH>', 'ADMIN');

```

## 4. Alkalmazás futtatása

```bash

npm run dev

```

## 5. Tesztek futtatása

```bash

cd client
npm test
cd ..

cd server
npm test
cd ..

```
