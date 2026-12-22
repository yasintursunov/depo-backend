import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
test('Migrations preserve data, enforce visibility and roll back invalid configuration', async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const run = async (sql) => (await db.query(sql)).rows;
  const migrate = (name) => db.exec(readFileSync('migrations/' + name + '.sql', 'utf8'));
  await db.exec('create role anon; create role authenticated; create role service_role bypassrls;');
  await migrate('001_init');
  const [{ id: u }, { id: v }] = await run(
    "insert into users(name) values ('a'),('b') returning id",
  );
  const [{ id: i }] = await run(
    "insert into inventories(title,owner_id) values ('test','" + u + "') returning id",
  );
  await run(`insert into items(inventory_id,"values") values ('${i}','{"a":"Lenovo"}')`);
  await migrate('002_modules');
  await migrate('002_modules');
  await run('set role service_role');
  assert.equal((await run('select * from visible_items(null)')).length, 0);
  assert.equal(
    (
      await run(
        `select * from visible_items('${u}') where search_vector @@ plainto_tsquery('simple','Lenovo')`,
      )
    ).length,
    1,
  );
  assert.equal((await run(`select * from visible_items('${v}')`)).length, 0);
  await run(`insert into inventory_access(inventory_id,user_id) values ('${i}','${v}')`);
  assert.equal((await run(`select * from visible_items('${v}')`)).length, 1);
  assert.equal(
    (await run("update items set custom_id='X' where version=1 returning version"))[0].version,
    2,
  );
  assert.equal(
    (await run("update items set custom_id='Y' where version=1 returning version")).length,
    0,
  );
  await run(`select * from replace_custom_elements('${i}','[{"element_type":"sequence"}]')`);
  await assert.rejects(run(`select * from replace_custom_elements('${i}','[{}]')`));
  assert.equal((await run('select * from custom_id_elements'))[0].element_type, 'sequence');
  for (let n = 0; n < 3; n++)
    await run(
      `insert into inventory_fields(inventory_id,title,kind) values ('${i}','title','number')`,
    );
  await assert.rejects(
    run(`insert into inventory_fields(inventory_id,title,kind) values ('${i}','title','number')`),
  );
  await run('set role anon');
  await assert.rejects(run('select * from users'));
  await assert.rejects(run('select * from visible_items(null)'));
});
