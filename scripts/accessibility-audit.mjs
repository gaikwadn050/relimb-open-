import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const tags = ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
const results = [];
const browser = await chromium.launch({headless:true});
try {
  for (const width of [1280,320]) {
    const context = await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
    const page = await context.newPage();
    for (const route of ['overview','datasets','evidence','library','about','contribute']) {
      await page.goto(base+(route==='overview'?'/':'/'+route),{waitUntil:'networkidle'});
      await page.locator('main h1').waitFor();
      const axe = await new AxeBuilder({page}).withTags(tags).analyze();
      const overflow = await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
      results.push({route,width,overflow,violations:axe.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,helpUrl:v.helpUrl,nodes:v.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary}))}))});
    }
    await context.close();
  }
  const context = await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const page = await context.newPage();
  await page.goto(base+'/#library');
  await page.waitForFunction(()=>window.location.pathname==='/library');
  await page.goto(base+'/',{waitUntil:'networkidle'});
  await page.getByRole('link',{name:'Skip to content',exact:true}).waitFor({state:'attached'});
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement?.textContent?.trim()),'Skip to content','First tab should focus skip link');
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.activeElement?.id==='main-content');
  await page.getByRole('link',{name:'Library',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='main-content');
  await page.getByRole('searchbox',{name:'Search the library'}).fill('GSE121737');
  await page.getByRole('heading',{name:'GSE121737',exact:true}).waitFor();
  await page.getByRole('link',{name:'Contribute',exact:true}).click();
  await page.locator('input[name=title]').fill('Accessibility workflow test');
  await page.locator('input[name=source]').fill('https://example.org/source');
  await page.locator('textarea[name=summary]').fill('Test-only draft; not a publication.');
  await page.locator('textarea[name=limitations]').fill('Test-only data.');
  await page.getByRole('checkbox').check();
  await page.getByRole('button',{name:'Prepare submission draft'}).click();
  await page.getByRole('heading',{name:'Your draft is ready'}).waitFor();
  const href = await page.getByRole('link',{name:/Open GitHub issue draft/}).getAttribute('href');
  assert.equal(new URL(href).hostname,'github.com');
  assert.equal(new URL(href).searchParams.get('title'),'Research contribution: Accessibility workflow test');
  await page.waitForFunction(()=>document.activeElement?.id==='research-draft');
  const draftAudit=await new AxeBuilder({page}).withTags(tags).analyze();
  results.push({route:'contribute-draft',width:390,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1),violations:draftAudit.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,helpUrl:v.helpUrl,nodes:v.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary}))}))});
  await context.close();
} finally {
  await browser.close();
  await writeFile('accessibility-results.json',JSON.stringify(results,null,2));
}
const failed=results.filter(x=>x.overflow||x.violations.length);
console.log(JSON.stringify({tested:results.length,failed},null,2));
assert.equal(failed.length,0,'Accessibility or responsive checks identified issues; inspect accessibility-results.json.');
console.log('Automated A/AA axe checks and keyboard/form smoke tests passed. Manual WCAG review is still required.');
