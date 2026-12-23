import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const db = new PGlite();
await db.exec(`create role authenticated;create role anon;create role service_role;
create schema auth;create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$ select current_setting('app.uid')::uuid $$;
grant usage on schema auth to authenticated;
insert into auth.users values('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');`);
await db.exec(await readFile("supabase/migrations/001_schema.sql", "utf8"));
const asUser = (n) =>
  db.exec(
    "set role authenticated; set app.uid='00000000-0000-0000-0000-00000000000" +
      n +
      "'",
  );
const prices = async () =>
  (
    await db.query(
      "select price::float as p from price_history order by price desc",
    )
  ).rows.map((r) => r.p);
await asUser(1);
const insert =
  "insert into products(user_id,url,name,current_price) values(auth.uid(),'https://example.com','Test',20)";
await db.exec(insert);
await assert.rejects(db.exec(insert), /duplicate key/);
await db.exec(
  "update products set current_price=20; update products set current_price=10",
);
assert.deepEqual(await prices(), [20, 10]);
await asUser(2);
assert.deepEqual(await prices(), []);
await db.exec("delete from products");
await asUser(1);
assert.deepEqual(await prices(), [20, 10]);
await db.exec("delete from products");
assert.deepEqual(await prices(), []);
await db.close();
console.log("Migration, uniqueness, history, isolation and cascade passed");
