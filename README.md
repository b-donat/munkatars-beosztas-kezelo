# Webalapú beosztás- és feladatkezelő rendszer

A projekt egy webalapú beosztás- és feladatkezelő rendszer, amely az ETO FC takarítási, karbantartási és fuvarozási folyamatainak támogatására készült.

A rendszer szerepköralapú jogosultságkezelést alkalmaz. Az egyes felhasználók a szerepkörüknek megfelelő funkciókat és adatokat érhetik el.

## Fő funkciók

### Általános funkciók

- bejelentkezés és kijelentkezés;
- elfelejtett jelszó visszaállítása;
- szerepköralapú jogosultságkezelés;
- reszponzív felhasználói felület;
- feladatok keresése és szűrése.

### Adminisztráció

- felhasználói fiókok létrehozása és módosítása;
- felhasználói fiókok aktiválása és deaktiválása;
- területek és helyszínek kezelése;
- rendszeradatok központi nyilvántartása.

### Takarítás

- egyedi takarítási feladatok létrehozása;
- ismétlődő takarítási feladatok kezelése;
- eseményekhez kapcsolódó takarítási feladatok kezelése;
- feladatok takarítókhoz rendelése és elvállalása;
- feladatok készre jelentése;
- vezetői ellenőrzés és jóváhagyás;
- feladatok újratakarításra történő visszaküldése;
- takarítói és vezetői megjegyzések rögzítése.

### Karbantartás

- karbantartási feladatok létrehozása és módosítása;
- prioritások és határidők kezelése;
- több karbantartó hozzárendelése egy feladathoz;
- elsődleges és másodlagos végrehajtók kijelölése;
- feladatok készre jelentése;
- vezetői ellenőrzés és jóváhagyás;
- feladatok javításra történő visszaküldése;
- munkavégzési és vezetői megjegyzések megőrzése.

### Fuvarozás

- fuvarfeladatok létrehozása és módosítása;
- sofőr és jármű kiválasztása;
- megrendelők és kapcsolattartók kezelése;
- indulási és érkezési címek rögzítése;
- köztes megállók kezelése;
- utaslétszám nyilvántartása;
- a járműkapacitás ellenőrzése;
- a sofőrök és járművek időbeli elérhetőségének ellenőrzése;
- fuvarfeladatok készre jelentése.

## Alkalmazott technológiák

### Frontend

- React
- TypeScript
- React Router
- Bootstrap
- CSS
- Vite

### Backend

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- Argon2id
- Nodemailer

### Adatbázis

- PostgreSQL

### Fejlesztési és ellenőrzési eszközök

- Visual Studio Code
- pgAdmin
- Postman
- Git
- GitHub Desktop
- ESLint
- Prettier

### Tesztelés

- Vitest
- Supertest
- React Testing Library
- jsdom

## Előfeltételek

A projekt futtatásához a következő szoftverek szükségesek:

- Node.js
- npm
- PostgreSQL
- Git

A pontos Node.js- és PostgreSQL-verziót a használt fejlesztői környezetnek megfelelően kell megadni.

A telepített verziók ellenőrzése:

```bash
node --version
npm --version
psql --version
git --version
```
