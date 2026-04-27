import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.toString()));
  
  await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle0' });
  
  // Try to login
  await page.type('input[type="email"]', 'test@example.com');
  await page.type('input[type="password"]', 'Password123!');
  await page.click('button[type="submit"]');
  
  await new Promise(r => setTimeout(r, 2000));
  
  // Go to rider dashboard
  await page.goto('http://localhost:5173/rider-dashboard', { waitUntil: 'networkidle0' });
  
  console.log('Finished testing.');
  await browser.close();
})();
