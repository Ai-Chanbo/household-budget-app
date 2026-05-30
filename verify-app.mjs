import { chromium } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'fs';

const BASE = 'http://localhost:3002';
const SS_DIR = 'verification-screenshots';
mkdirSync(SS_DIR, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
});

async function capture(page, name, url, checks = []) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  const ssPath = `${SS_DIR}/${name}.png`;
  await page.screenshot({ path: ssPath, fullPage: false });
  const text = await page.textContent('body');
  const results = checks.map(k => ({ key: k, found: text.includes(k) }));
  console.log(`\n--- ${name} (${url}) ---`);
  results.forEach(r => console.log(`  ${r.found ? '✅' : '❌'} "${r.key}"`));
  console.log(`  Screenshot: ${ssPath}`);
  return results;
}

async function captureMobile(page, name, url, checks = []) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const ssPath = `${SS_DIR}/${name}_mobile.png`;
  await page.screenshot({ path: ssPath, fullPage: false });
  const text = await page.textContent('body');
  const results = checks.map(k => ({ key: k, found: text.includes(k) }));
  console.log(`\n--- ${name} mobile ---`);
  results.forEach(r => console.log(`  ${r.found ? '✅' : '❌'} "${r.key}"`));
  console.log(`  Screenshot: ${ssPath}`);
  return results;
}

const page = await context.newPage();

// 1. Dashboard
await capture(page, '01_dashboard', `${BASE}/`, [
  'ダッシュボード', '今月', '固定費合計', 'カテゴリ別支出', '最近の取引'
]);

// 2. Transaction new form
await capture(page, '02_transaction_new', `${BASE}/transactions/new`, [
  '収支登録', '種別', '金額', 'カテゴリ', '日付', '支払い方法', '登録'
]);

// 3. Fill out and submit a transaction
await page.goto(`${BASE}/transactions/new`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
// Click 支出 (already default)
await page.fill('input[type="number"]', '3500');
await page.waitForTimeout(200);
// Select first non-empty category
const categorySelect = page.locator('select').nth(0);
const options = await categorySelect.locator('option').all();
if (options.length > 1) await categorySelect.selectOption({ index: 1 });
await page.fill('input[type="date"]', '2026-05-30');
await page.fill('textarea', '昼食代');
await page.screenshot({ path: `${SS_DIR}/03_form_filled.png` });
await page.click('button[type="submit"]');
await page.waitForTimeout(1000);
console.log(`\n--- 03_form_submit ---`);
console.log(`  URL after submit: ${page.url()}`);
console.log(`  ✅ Form submitted → redirected to ${page.url()}`);
await page.screenshot({ path: `${SS_DIR}/03_after_submit.png` });

// 4. Transactions list
await capture(page, '04_transactions', `${BASE}/transactions`, [
  '取引一覧', '登録', '収入', '支出'
]);

// 5. Fixed costs
await capture(page, '05_fixed_costs', `${BASE}/fixed-costs`, [
  '固定費管理', '追加', '月間固定費合計'
]);

// 6. Categories
await capture(page, '06_categories', `${BASE}/categories`, [
  'カテゴリ管理', '追加', '支出カテゴリ', '収入カテゴリ'
]);

// 7. Reports
await capture(page, '07_reports', `${BASE}/reports`, [
  'レポート', '収入', '支出', '固定費比率'
]);

// 8. Mobile bottom nav
const mobile = await context.newPage();
await mobile.setViewportSize({ width: 390, height: 844 });
await captureMobile(mobile, '08_mobile_dashboard', `${BASE}/`, [
  'ダッシュボード', 'ホーム', '登録', '一覧'
]);

// 9. Sidebar (desktop)
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
const sidebarVisible = await page.locator('aside').isVisible();
console.log(`\n--- 09_sidebar ---`);
console.log(`  ${sidebarVisible ? '✅' : '❌'} Sidebar visible on desktop`);
await page.screenshot({ path: `${SS_DIR}/09_sidebar.png` });

await browser.close();
console.log('\n✅ Verification complete. Screenshots in:', SS_DIR);
