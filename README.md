# Webalapú beosztás- és feladatkezelő rendszer

A projekt egy webalapú beosztás- és feladatkezelő rendszer, amely az ETO FC takarítási, karbantartási és fuvarozási folyamatainak támogatására készült.

A rendszer szerepköralapú jogosultságkezelést alkalmaz. Az egyes felhasználók kizárólag a szerepkörüknek megfelelő funkciókat és adatokat érhetik el.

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
- feladatok takarítókhoz rendelése;
- általános feladatok elvállalása;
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
- járműkapacitás ellenőrzése;
- sofőrök és járművek időbeli elérhetőségének ellenőrzése;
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
- Helmet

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
- jsdom tesztkörnyezet

A backend automatizált tesztjeit a Vitest futtatja, míg a Supertest az Express API-végpontok vizsgálatát támogatja. A frontend komponenstesztjei Vitest és React Testing Library használatával, jsdom tesztkörnyezetben futnak.

## Előfeltételek

A projekt futtatásához a következő szoftverek szükségesek:

- Node.js
- npm
- PostgreSQL
- Git

A telepített verziók a következő parancsokkal ellenőrizhetők:

```bash
node --version
npm --version
psql --version
git --version
```

## A projekt letöltése

A projekt klónozása:

```bash
git clone <GIT_TARHELY_URL>
cd munkatars-beosztas-kezelo
```

A `<GIT_TARHELY_URL>` helyére a projekt tényleges Git-tárhelyének címét kell írni.

Amennyiben a projekt tömörített fájlként áll rendelkezésre, csomagold ki, majd nyisd meg a létrejött könyvtárat terminálban vagy a Visual Studio Code alkalmazásban.

## Projektstruktúra

```text
munkatars-beosztas-kezelo/
├── client/
│   ├── public/
│   │   ├── fonts/
│   │   └── eto_logo.png
│   ├── src/
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   ├── tsconfig.app.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   └── vite.config.ts
├── generated/
├── prisma/
│   ├── migrations/
│   ├── migrations_old/
│   └── schema.prisma
├── server/
│   ├── src/
│   ├── package-lock.json
│   ├── package.json
│   └── tsconfig.json
├── .env
├── .env.example
├── .gitignore
├── package-lock.json
├── package.json
├── prisma.config.ts
└── README.md
```

A `client` könyvtár a React-alapú felhasználói felületet, a `server` könyvtár az Express.js-alapú backendet tartalmazza. A Prisma adatbázisséma és a migrációk a projekt gyökérkönyvtárában található `prisma` mappában helyezkednek el. A `generated` könyvtár a Prisma által generált fájlokat tartalmazza.

A `node_modules` könyvtárakat az `npm install` parancs automatikusan létrehozza, ezért azok nem kerülnek verziókezelésbe.

## Környezeti változók beállítása

A szükséges környezeti változók mintáját a projekt gyökérkönyvtárában található `.env.example` fájl tartalmazza.

### Windows PowerShell

```powershell
Copy-Item .env.example .env
```

### Linux vagy macOS

```bash
cp .env.example .env
```

A másolást követően töltsd ki a `.env` fájlban szereplő környezeti változókat a saját fejlesztői környezetednek megfelelően.

Példa az adatbázis-kapcsolati karakterláncra:

```env
DATABASE_URL="postgresql://FELHASZNALO:JELSZO@localhost:5432/ADATBAZIS_NEVE"
```

A környezeti változók pontos neveit és formátumát a `.env.example` fájl tartalmazza.

> **Fontos:** valódi jelszó, munkamenettitok, adatbázis-kapcsolati adat vagy e-mail-hitelesítési adat nem kerülhet a Git-tárhelyre.

A `.gitignore` fájlnak tartalmaznia kell a következő bejegyzést:

```gitignore
.env
```

## Függőségek telepítése

A projekt gyökérkönyvtárában telepítsd a Prisma működéséhez szükséges függőségeket:

```bash
npm install
```

Telepítsd a backend függőségeit:

```bash
cd server
npm install
cd ..
```

Telepítsd a frontend függőségeit:

```bash
cd client
npm install
cd ..
```

## Adatbázis előkészítése

1. Indítsd el a PostgreSQL-adatbázis-kezelőt.
2. Hozz létre egy új adatbázist.
3. Add meg az adatbázis kapcsolati adatait a `.env` fájl `DATABASE_URL` változójában.
4. A Prisma-parancsokat a projekt gyökérkönyvtárában futtasd.

A Prisma Client generálása:

```bash
npx prisma generate
```

A meglévő adatbázis-migrációk alkalmazása:

```bash
npx prisma migrate deploy
```

Fejlesztői környezetben, új migráció létrehozásakor:

```bash
npx prisma migrate dev
```

A Prisma adatbázisséma a következő fájlban található:

```text
prisma/schema.prisma
```

A jelenleg használt adatbázis-migrációkat a következő könyvtár tartalmazza:

```text
prisma/migrations/
```

A `migrate dev` parancs fejlesztői környezetben használható. A `migrate deploy` a korábban elkészített migrációk alkalmazására szolgál.

## Backend indítása

A projekt gyökérkönyvtárából lépj a backend könyvtárába:

```bash
cd server
```

Indítsd el a fejlesztői szervert:

```bash
npm run dev
```

Sikeres indítás esetén a backend alapértelmezetten a következő címen érhető el:

```text
http://localhost:3000
```

Az alkalmazás és az adatbázis kapcsolatának ellenőrzésére szolgáló végpont:

```text
GET http://localhost:3000/api/health
```

Sikeres válasz:

```json
{
  "status": "ok",
  "database": "connected"
}
```

## Frontend indítása

Nyiss egy második terminált, majd a projekt gyökérkönyvtárából lépj a frontend könyvtárába:

```bash
cd client
```

Indítsd el a Vite fejlesztői szervert:

```bash
npm run dev
```

A terminál megjeleníti a frontend helyi elérési címét. Ez alapértelmezés szerint:

```text
http://localhost:5173
```

A frontend fejlesztői proxyja a `/api` kezdetű kéréseket a következő címen futó backendhez továbbítja:

```text
http://localhost:3000
```

## Az alkalmazás fejlesztői futtatása

Az alkalmazás működéséhez a frontendet és a backendet külön terminálban kell elindítani.

### Első terminál

```bash
cd server
npm run dev
```

### Második terminál

```bash
cd client
npm run dev
```

Ezután nyisd meg a frontend termináljában megjelenő helyi címet egy webböngészőben:

```text
http://localhost:5173
```

## Tesztek futtatása

### Backendtesztek

A projekt gyökérkönyvtárából lépj a backend könyvtárába:

```bash
cd server
```

Futtasd a teszteket:

```bash
npm test
```

A backendtesztek többek között a következő területeket vizsgálják:

- az API és az adatbázis közötti kapcsolat;
- nem létező API-végpontok kezelése;
- védett végpontok jogosultságkezelése;
- karbantartási prioritások validálása;
- kötelező szöveges adatok ellenőrzése;
- határidők validálása.

### Frontendtesztek

A projekt gyökérkönyvtárából lépj a frontend könyvtárába:

```bash
cd client
```

Futtasd a teszteket:

```bash
npm test
```

A frontendtesztek a bejelentkezési felület megjelenítését és alapvető működését ellenőrzik, beleértve:

- a felhasználónévmező megjelenítését;
- a jelszómező megjelenítését;
- a bejelentkezési gomb megjelenítését;
- a jelszó megjelenítését és elrejtését;
- az üres mezők esetén megjelenő hibaüzenetet.

## Felhasználói szerepkörök

A rendszer a következő felhasználói szerepköröket kezeli:

- adminisztrátor;
- takarításvezető;
- koordinátor;
- takarító;
- karbantartásvezető;
- karbantartó;
- sofőrvezető;
- sofőr.

Az egyes szerepkörök kizárólag a hozzájuk rendelt funkciókat és adatokat érhetik el.

## Biztonsági megoldások

A rendszerben alkalmazott fontosabb biztonsági megoldások:

- szerepköralapú jogosultságkezelés;
- munkamenetalapú hitelesítés;
- jelszókivonatok tárolása Argon2id használatával;
- sikertelen hitelesítési próbálkozások korlátozása;
- egyszer használatos jelszó alkalmazása a jelszó-visszaállítás során;
- HTTP-biztonsági fejlécek beállítása Helmet segítségével;
- bizalmas konfigurációs adatok elkülönítése `.env` fájlban;
- környezeti változók kizárása a verziókezelésből.

## Dokumentáció

A rendszer részletes tervezési és megvalósítási dokumentációját a projekthez kapcsolódó szakdolgozat tartalmazza.

A szakdolgozat bemutatja:

- az üzleti folyamatokat és a felhasználói igényeket;
- a funkcionális és nem funkcionális követelményeket;
- a használatieset- és aktivitásdiagramokat;
- az alkalmazás architektúráját;
- az adatmodellt;
- a megvalósított felhasználói felületeket;
- a validációs és tesztelési folyamatot.

## Ismert korlátok

- A rendszer éles szervezeti környezetben még nem került bevezetésre.
- Az automatizált tesztek nem fedik le az alkalmazás valamennyi felhasználói folyamatát.
- Egyes böngészők között kisebb megjelenítési eltérések fordulhatnak elő.
- A végleges telepítési és üzemeltetési környezet kialakítása még szükséges.
- Az adatmentési és helyreállítási folyamat további kialakítást igényel.

## Továbbfejlesztési lehetőségek

- az alkalmazás konténerizációja Docker használatával;
- automatizált end-to-end tesztek kialakítása;
- automatikus felhasználói értesítések;
- adatmentési és helyreállítási folyamatok kialakítása;
- korábbi adatok hatékonyabb visszakeresése;
- statisztikai és vezetői kimutatások készítése;
- adatok exportálásának támogatása;
- feladatokhoz kapcsolódó dokumentumok és fényképek feltöltése;
- további felhasználói kényelmi funkciók megvalósítása.

## Projekt állapota

A szakdolgozat keretében meghatározott alapvető funkciók megvalósultak és tesztelhetők. A rendszer éles bevezetése előtt további tesztelésre, üzemeltetési előkészítésre és kisebb felületi finomításokra van szükség.

## Szerző

**Balaton Donát**
