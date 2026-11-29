import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('contraste após fontes e animações',async({page},info)=>{
 await page.goto('/');
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.getAnimations().filter(a=>a.effect?.getComputedTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})));});
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 await info.attach('axe-stable.json',{body:JSON.stringify(result.violations,null,2),contentType:'application/json'});
 expect(result.violations.filter(v=>['serious','critical'].includes(v.impact??''))).toEqual([]);
});
