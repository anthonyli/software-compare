import {test,expect} from '@playwright/test';
test('Local TTS shows licensing and hardware distinctions in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/local-tts-engines/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-local-tts-engines-notes]')).toContainText(lang==='en'?'explicitly and lawfully authorized reference voices':'取得明确合法授权的参考声音',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['piper-tts','kokoro-tts','pocket-tts','cosyvoice','qwen3-tts','coqui-tts-idiap','sherpa-onnx','neutts-mini-1'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['piper-tts','完整训练及微调链','full training and fine-tuning chain'],['kokoro-tts','独立中文 v1.1-zh','separate Chinese v1.1-zh'],['pocket-tts','未核实官方中文模型','No official Chinese model verified'],['cosyvoice','18+ 中文方言','18+ Chinese dialects'],['qwen3-tts','Base 才是参考音色模型','Base is the reference-voice model'],['coqui-tts-idiap','非商业使用','noncommercial use'],['sherpa-onnx','不是新的独立音色模型','not a new independent voice model'],['neutts-mini-1','100 万美元','US$1 million']]){
    await page.goto('/p/local-tts-engines/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/local-tts-engines.svg');await expect(page.locator('svg')).toBeVisible();
});
