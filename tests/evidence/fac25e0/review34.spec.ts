import {test,expect} from '@playwright/test';
test('exploração de navegação, teclado, lojas e responsividade',async({page},info)=>{
 await page.goto('/');
 if(info.project.name.startsWith('webkit')) await page.getByTestId('skip-link').focus(); else await page.keyboard.press('Tab');
 await expect(page.getByTestId('skip-link')).toBeFocused();
 await page.keyboard.press('Enter');
 await expect(page.getByRole('main')).toBeFocused();
 await page.getByTestId('nav-stores').click();
 await expect(page).toHaveURL(/#lojas$/);
 await expect(page.getByTestId('stores')).toBeInViewport();
 await expect(page.getByTestId('store-directions')).toHaveCount(3);
 const anchors=await page.getByRole('link').evaluateAll(as=>as.map(a=>a.getAttribute('href')).filter(Boolean));
 for(const href of anchors){if(href!.includes('#')){const id=new URL(href!,page.url()).hash.slice(1);expect(await page.locator(`[id="${id}"]`).count(),href!).toBe(1);}}
 await expect(page.locator('a[href*="wa.me"]')).toHaveCount(0);
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [320,390,768,1280]){await page.setViewportSize({width,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),`overflow ${width}`).toBeLessThanOrEqual(0);}
 await page.setViewportSize(info.project.name.endsWith('mobile')?{width:390,height:844}:{width:1280,height:800});
 await page.goto('/');
 await page.screenshot({path:`evidence/${info.project.name}.png`,fullPage:true});
});
