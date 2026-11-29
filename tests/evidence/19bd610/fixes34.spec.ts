import {test,expect} from '@playwright/test';
test('favicon e contraste do hero em cada frame da entrada',async({page,request},info)=>{
 const icon=await request.get('/favicon.ico');expect(icon.status()).toBe(200);expect((await icon.body()).length).toBeGreaterThan(0);
 await page.addInitScript(()=>{
  const samples:any[]=[];(window as any).heroSamples=samples;
  let start:number|undefined;
  function frame(t:number){
   const button=document.querySelector('[data-testid="hero-stores"]');
   if(button){
    start??=t;const s=getComputedStyle(button);let opacity=1;
    for(let e:Element|null=button;e;e=e.parentElement)opacity*=Number(getComputedStyle(e).opacity);
    const channel=(v:number)=>{v/=255;return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4;};
    const lum=(c:string)=>{const a=c.match(/[\d.]+/g)!.map(Number);return .2126*channel(a[0])+.7152*channel(a[1])+.0722*channel(a[2]);};
    const a=lum(s.color),b=lum(s.backgroundColor);
    samples.push({ms:t-start,fg:s.color,bg:s.backgroundColor,opacity,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)});
   }
   if(start===undefined||t-start<1000)requestAnimationFrame(frame);
   else (window as any).heroSamplingDone=true;
  }requestAnimationFrame(frame);
 });
 await page.goto('/');await page.waitForFunction(()=>(window as any).heroSamplingDone);
 const samples=await page.evaluate(()=>(window as any).heroSamples);
 await info.attach('hero-frames.json',{body:JSON.stringify(samples,null,2),contentType:'application/json'});
 expect(samples.length).toBeGreaterThan(5);
 expect(samples[0].ms).toBe(0);
 for(const s of samples){expect(s.opacity).toBe(1);expect(s.ratio).toBeGreaterThanOrEqual(4.5);}
});
