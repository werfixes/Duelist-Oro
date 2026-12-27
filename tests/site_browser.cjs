const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {chromium} = require('playwright');
const {readFile} = require('node:fs/promises');
const origin = 'http://127.0.0.1:8787';

async function run() {
  const server = spawn('python', ['-B', '-u', 'scripts/site_server.py', '--port', '8787'],
    {stdio:['ignore','pipe','inherit'], windowsHide:true});
  let browser;
  try {
    // За зайнятого порту сервер завершується без рядка запуску.
    const ready = await Promise.race([
      once(server.stdout, 'data').then(([buf]) => buf.toString().includes(origin)),
      once(server, 'exit').then(() => false)
    ]);
    assert.ok(ready, 'Для тесту потрібен вільний порт 8787');
    browser = await chromium.launch({channel:process.env.ORO_BROWSER || 'msedge'});
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    page.setDefaultTimeout(30000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
    await page.route('**/*', route => {
      const url = route.request().url();
      if (new URL(url).origin === origin) return route.continue();
      errors.push(url);
      return route.abort();
    });
    await page.goto(origin);
    await page.waitForSelector('#actions a');
    const profile = () => page.evaluate(() => OroProfile.get());
    for (const [key, done] of [['oro.route.1.0.1',22], ['passive-tree.route.1.0.1',39]]) {
      await page.evaluate(([k,v]) => {
        localStorage.removeItem('duelist-oro.profile.v1');
        localStorage.setItem(k,v);
      }, [key,done]);
      await page.reload();
      assert.equal((await profile()).tree.done, done);
    }
    await page.click('nav a[href="#/profile"]');
    await page.waitForSelector('#loadout');
    const result = await page.evaluate(() => {
      const api = OroProfile;
      const copy = api.get();
      copy.tree.done = 0;
      let count = 0;
      const off = api.subscribe(p => {count++; p.tree.done = 1;});
      api.update({level:120,act:9,quests:15,extra:5,base:{str:10,fireRes:-20},
        tree:{...api.get().tree,stats:{str:20}},ascendancy:{stats:{str:2}},
        equipment:{stats:{str:30,fireRes:120,dex:0}},skills:{label:'А',supports:['Б']}});
      off();
      api.update({skills:{label:'В'}});
      return {count,p:api.get()};
    });
    const {p, count} = result;
    assert.deepEqual([count,p.tree.done,p.level,p.act,p.quests,p.extra,p.points], [1,39,100,7,12,3,126]);
    assert.deepEqual(p.skills, {label:'В'});
    assert.deepEqual([p.totals.str,p.totals.dex,p.totals.life,p.totals.fireRes], [62,0,null,100]);
    const dex = page.locator('main [data-field="base.dex"]');
    await dex.fill('44');
    await dex.blur();
    assert.equal(await page.locator('#requirements .met').count(),3);
    await page.click('.quick');
    await page.selectOption('#quick-dialog [data-field="act"]','4');
    await page.click('#quick-dialog .plan');
    await page.click('#quick-dialog .close');
    await page.reload();
    const saved = await profile();
    assert.deepEqual([saved.points,saved.tree.done,saved.base.dex],[72,39,44]);
    await page.click('nav a[href="#/docs"]');
    await page.click('main a[href="#/docs/build"]');
    await page.waitForSelector('article h1');
    await page.goBack();
    await page.waitForSelector('.library');
    await page.goForward();
    await page.waitForSelector('article h1');
    console.log('OK — міграція, профіль, бюджет, документи й історія');
    // Чистий контекст для маршруту без підставлених внесків профілю.
    await page.evaluate(() => localStorage.clear());
    await page.goto(origin + '/#/passive-tree');
    const tree = page.frameLocator('main iframe');
    const acts = tree.locator('#acts button');
    await acts.first().waitFor();
    assert.equal(await acts.count(),7);
    const ends = [22,39,58,69,79,88,123];
    for (const [i,end] of ends.entries()) {
      await acts.nth(i).click();
      assert.match(await tree.locator('#stage').innerText(),new RegExp('–'+end+'(?![0-9])'));
      assert.equal(await tree.locator('#list [data-i="'+end+'"]').count(),1);
    }
    const [file] = await Promise.all([
      page.waitForEvent('download'), tree.locator('a[download]').click()
    ]);
    assert.deepEqual(await readFile(await file.path()),await readFile('build/passive-tree/Duelist-Oro.build'));
    await tree.locator('#list [data-i="124"]').click();
    await tree.locator('#take').click();
    assert.equal(await tree.locator('#count').innerText(),'123 + 1');
    await tree.locator('#undo').click();
    await page.reload();
    await tree.locator('#count').filter({hasText:/^123 \/ 123$/}).waitFor();
    const shared = await page.evaluate(() => document.querySelector('iframe').contentWindow.OroProfile === OroProfile);
    if (shared || process.argv.includes('--integrated')) {
      assert.ok(shared, 'Фрейм дерева ще не використовує спільний профіль');
      assert.equal((await profile()).tree.done,123);
    } else console.warn('Пропущено зв’язок 01 → 00 до інтеграції');
    await page.click('nav a[href="#/"]');
    await page.waitForSelector('#actions a');
    await page.click('#switcher summary');
    await page.click('#modules a[href="#/passive-tree"]');
    await tree.locator('#count').filter({hasText:/^123 \/ 123$/}).waitFor();
    assert.deepEqual(errors,[]);
    console.log('OK — сім етапів, файл, умовне очко, скасування та збереження');
  } finally {
    server.kill();
    if (browser) await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
