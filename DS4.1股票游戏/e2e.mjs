import { chromium } from 'playwright-core';
const EXE=process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1169/chrome-linux/headless_shell';
const browser = await chromium.launch({ executablePath: EXE, args:['--no-sandbox'] });
const page = await browser.newPage({ viewport:{width:1440,height:1000} });
const errs=[]; page.on('pageerror', e=>errs.push(e.message)); page.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});
await page.goto('http://localhost:4184/',{waitUntil:'networkidle'});
await page.getByRole('button',{name:/下一步/}).click();
await page.getByRole('button',{name:/开立账户/}).click();
await page.waitForTimeout(500);
const acct = async()=>await page.evaluate(()=>JSON.parse(localStorage.getItem('cangwu-paper-market-v1')).account);
// buy 200 @market
await page.goto('http://localhost:4184/#/stock/790958',{waitUntil:'networkidle'});
await page.getByRole('button',{name:'买入', exact:true}).first().click();
await page.locator('[role=dialog] input[aria-label="委托数量"]').fill('200');
await page.getByRole('button',{name:/确认买入/}).click();
await page.waitForTimeout(500);
let a = await acct();
console.log('BUY', {trades:a.trades.length, qty:a.holdings['790958']?.qty, sellable:a.holdings['790958']?.sellable, cash:Math.round(a.cash)});
// sell same day should be blocked
await page.getByRole('button',{name:'卖出', exact:true}).first().click();
await page.waitForTimeout(200);
const disabled = await page.getByRole('button',{name:/确认卖出/}).isDisabled();
const dialog = await page.locator('[role=dialog]').innerText();
console.log('SAME_DAY_SELL_BLOCKED', disabled, dialog.includes('T+1'));
await page.keyboard.press('Escape');
// close day
await page.getByRole('button',{name:'收盘', exact:true}).first().click();
await page.waitForTimeout(800);
await page.getByRole('button',{name:/进入新交易日/}).click();
await page.waitForTimeout(500);
a = await acct();
console.log('NEXT_DAY', {session:a.session, sellable:a.holdings['790958']?.sellable, navPoints:a.navHistory.length});
await page.goto('http://localhost:4184/#/stock/790958',{waitUntil:'networkidle'});
await page.getByRole('button',{name:'卖出', exact:true}).first().click();
await page.waitForTimeout(300);
await page.getByRole('button',{name:/确认卖出/}).click();
await page.waitForTimeout(500);
a = await acct();
console.log('SELL', {trades:a.trades.length, qty:a.holdings['790958']?.qty, sellable:a.holdings['790958']?.sellable, cash:Math.round(a.cash), realized:Math.round(a.trades.find(t=>t.side==='sell')?.realized||0), fees:a.feesPaid});
// news
await page.goto('http://localhost:4184/#/news',{waitUntil:'networkidle'});
await page.getByRole('button',{name:/全部已读/}).click();
await page.waitForTimeout(300);
a = await acct(); console.log('NEWS_READ', a.readNews.length);
// academy quiz
await page.goto('http://localhost:4184/#/academy',{waitUntil:'networkidle'});
const quizButtons = page.locator('article button').filter({hasText:/%/});
await page.getByRole('button',{name:'40%'}).click();
await page.getByRole('button',{name:'非常看好就满仓单票'}).click();
await page.getByRole('button',{name:/提交答案/}).click();
await page.waitForTimeout(400);
a = await acct(); console.log('LESSON', a.lessons.length, 'XP', a.xp);
// search overlay
await page.keyboard.press('/');
await page.waitForTimeout(300);
await page.locator('input[aria-label="搜索股票"]').fill('储能');
await page.waitForTimeout(200);
const found = await page.locator('button').filter({hasText:'极昼储能'}).count();
console.log('SEARCH_HITS', found);
await page.screenshot({path:'.shots/j-search.png'});
await page.keyboard.press('Escape');
console.log('ERRORS', JSON.stringify([...new Set(errs)]));
await browser.close();
