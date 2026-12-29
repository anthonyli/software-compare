import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url));
const json=p=>JSON.parse(read(p)),c=json('categories/shell-interpreters.json'),e=json('site/src/i18n/shell-interpreters-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('shell choices distinguish script compatibility, structured pipelines, Windows and MCP trust',()=>{
 const [b,z,f,p,n,l]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['gnu-bash','zsh','fish-shell','powershell','nushell','elvish']);
 assert.equal(b.features.posix_shell.value,'yes');assert.equal(z.features.posix_shell.value,'partial');assert.equal(f.features.posix_shell.value,'no');
 for(const x of [b,z,f])assert.equal(x.features.structured_pipeline.value,'no');
 for(const x of [p,n,l])assert.equal(x.features.structured_pipeline.value,'yes');
 for(const x of [b,z,f])assert.equal(x.features.windows_native.value,'partial');
 for(const x of [p,n,l])assert.equal(x.features.windows_native.value,'yes');
 for(const x of [b,z,f]){const platform=x.platforms.find(y=>y.startsWith('Windows（'));assert.match(e[platform],/^Windows \(.*\)$/)}
 assert.match(b.latest_release,/patch 20/);assert.match(b.free_tier_limits,/补丁级别/); assert.match(z.free_tier_limits,/sh\/ksh 模拟不保证完整兼容/);
 assert.match(f.free_tier_limits,/WSL\/Cygwin\/MSYS2/);assert.match(p.free_tier_limits,/POWERSHELL_TELEMETRY_OPTOUT=1/);assert.match(p.free_tier_limits,/7.6 LTS/);
 assert.equal(n.features.mcp_server.value,'yes');assert.match(n.free_tier_limits,/HTTP 传输无认证/);assert.match(e[n.free_tier_limits],/HTTP transport has no authentication/);assert.match(l.free_tier_limits,/0.21.0/);assert.match(l.free_tier_limits,/HEAD/);
 for(const x of c.products){assert.equal(x.pricing_model,'完全免费');assert.equal(x.prices[0].price,'免费');assert.deepEqual(Object.keys(x.features),c.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,x.latest_release_date_note,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts').toString(),/"terminal-emulators", "shell-interpreters", "shell-prompt-tools"/);
 assert.match(read('site/src/pages/c/[slug].astro').toString(),/data-shell-interpreters-notes/);
});
test('Zsh and fish logos have exact official artwork and permitted reference',()=>{
 const sum=b=>createHash('sha256').update(b).digest('hex');
 assert.equal(logos.zsh,'https://github.com/Zsh-art/logo/blob/17617f2f6c70c65943a48745c91d997e7561f19d/svg/color_logomark.svg');
 assert.equal(sum(read('site/public/licenses/product-logos/zsh-source.svg.txt')),'2a63ac92baea0e4a03c039b3f83a2c188b7b02310b3c10c7c730398e05e0b8e2');
 assert.equal(sum(read('site/public/product-logos/zsh.webp')),'8209345ad1b3c1843667e51753195aa20a5ae6f589ea4dcd3a13e49a9bd518b5');
 const notice=read('site/public/licenses/product-logos/zsh.txt').toString();assert.match(notice,/CC BY-SA 4.0/);assert.match(notice,/Guist/);assert.match(read('site/src/pages/terms.astro').toString(),/product-logos\/zsh.txt/);
 assert.equal(logos['fish-shell'],'https://github.com/fish-shell/fish-site/blob/13747b09a803f83ebab03ad024633007fa928ba5/artwork/4.x/fish_4_vector_no_bg.svg');
 assert.equal(sum(read('site/public/licenses/product-logos/fish-shell-source.svg.txt')),'92dbcfa2598d4119dfef45e533c5473fc09d90462064bf0d95fa56454611f866');
 assert.equal(sum(read('site/public/product-logos/fish-shell.webp')),'65ee066a3b80e386102c0c9fcdf96e65bea41486f354341dca87372fab41e824');
 assert.match(read('site/public/licenses/product-logos/fish-shell.txt').toString(),/TRADEMARKS.md/);assert.match(read('site/src/pages/terms.astro').toString(),/product-logos\/fish-shell.txt/);
 assert.equal(logos.elvish,'https://raw.githubusercontent.com/elves/elvish/26a8bd5c4ee1eb5c0a2d53578d0368de2b8b3274/website/favicons/apple-touch-icon.png');
 for(const x of c.products.filter(p=>!['gnu-bash','zsh','fish-shell','elvish'].includes(p.id)))assert.equal(logos[x.id],undefined,x.id);
});
