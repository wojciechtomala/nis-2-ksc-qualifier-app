const dbName = process.env.MONGO_APP_DB;
const user = process.env.MONGO_APP_USER;
const pwd = process.env.MONGO_APP_PASSWORD;

if (!dbName || !user || !pwd) {
  throw new Error('Brak MONGO_APP_DB / MONGO_APP_USER / MONGO_APP_PASSWORD');
}

const appDb = db.getSiblingDB(dbName);
appDb.createUser({ user, pwd, roles: [{ role: 'readWrite', db: dbName }] });
print(`Utworzono użytkownika aplikacji "${user}" dla bazy "${dbName}"`);
