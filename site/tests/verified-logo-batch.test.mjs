import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const sources=JSON.parse(read('site/src/lib/product-logo-sources.json'));
const rows=[["pytest", "python-unit-testing", "https://github.com/pytest-dev/design/blob/43bbb9b7c2fd484a60c6922b903ca76796b3f45b/pytest_logo/pytest_logo_notext.svg", "7fe7a53b44913d4de037465ed0e6761a175f16aa2103872f25bb4a6857e2b14c", [84, 96]], ["llamaindex", "agent-development-frameworks", "https://www.llamaindex.ai/assets/brand/kit/llamaindex-mark.svg", "4a14a6f4ac02243c0badff9c27730d2c92e3a05bba51c7fb605aba2a165f0b4a", [96, 96]], ["pipecat", "realtime-voice-agents", "https://github.com/pipecat-ai/voice-ui-kit/blob/51af2b5c77f33844f50118314ba7a035bb4053e5/package/src/components/elements/PipecatLogo.tsx", "a6c8ca4e3fcd123ca5315ef35174f310a5964b9bbba252a74d14c6355d0edff0", [96, 56]], ["tmux", "terminal-multiplexers", "https://raw.githubusercontent.com/tmux/tmux/0731f0dc0d71e412716c5e01c919610456bbb5b5/logo/icons/128x128/tmux.png", "7f0b5b30f46265400a803e754a0515fcd909dfbdfd70ec59faf9ac85f5587a4d", [96, 96]], ["gnu-bash", "shell-interpreters", "https://raw.githubusercontent.com/odb/official-bash-logo/e44dab9f89aadd410ff04825b2692eab16711211/assets/Logos/Icons/PNG/128x128.png", "7822dafb31a9ec3035891ece78e9224b41c458301507be32e63b073fe16ca3f1", [96, 96]], ["zitadel", "identity-platforms", "https://raw.githubusercontent.com/zitadel/zitadel/3ec2edf97e50f207444b6683eb12f51cd48cf41c/apps/login/public/logo/zitadel-logo-solo-lightdesign.svg", "fef905f052a6cca7c1635625c3d0b6680e1889674fe7fc1ff35b681d772848be", [96, 96]], ["hexo", "static-site-generators", "https://github.com/hexojs/logo/blob/423b96993288632a5c499e15e5b7cf89ddd31d95/hexo-logo-avatar-transparent-background.png", "785ead1e151ae52f3fc15a35ba2dcc097dd1021966271776c6837ed183886515", [96, 96]], ["grype", "software-vulnerability-scanners", "https://anchore.com/wp-content/uploads/2024/11/grype-logo.svg", "f9e501f0474d2c1826bdf4f9915c0a1e116595cca51b3aef27ccc264f1fcceb9", [87, 96]], ["trivy", "software-vulnerability-scanners", "https://github.com/aquasecurity/trivy/blob/b2f6600b80d2763e67901dc84b5a028efc8f6d65/brand/Trivy-OSS-Logo-Color-Stacked-RGB.png", "ffc67053b73cbd0edc4941ba6ef5df413a6130055c67bd1f96d72c904827bbf9", [96, 96]]];
test('December 27 verified product logo batch has exact bounded assets and attribution',()=>{
 for(const [id,category,source,sha,size] of rows){
  assert.equal(sources[id],source,id);
  assert.ok(JSON.parse(read('categories/'+category+'.json')).products.some(p=>p.id===id),id);
  const b=read('site/public/product-logos/'+id+'.webp');
  assert.equal(createHash('sha256').update(b).digest('hex'),sha,id);
  assert.ok(b.length<=24*1024,id);
  // Extended WebP header with XMP: canvas dimensions are three-byte little endian values plus one.
  assert.equal(b.toString('ascii',12,16),'VP8X',id);
  assert.deepEqual([1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)],size,id);
  assert.ok(Math.max(...size)<=96,id);
  assert.ok(b.includes(Buffer.from(source)),id);
  assert.match(read('site/public/licenses/product-logos/'+id+'.txt').toString(),/Technical changes by Compare/);
  assert.ok(read('site/public/licenses/product-logos/'+id+'.txt').includes(Buffer.from(source)),id);
  assert.ok(read('site/public/licenses/product-logos/official-icons-2026-12-27.txt').includes(Buffer.from(source)),id);
 }
 assert.match(read('site/src/pages/terms.astro').toString(),/product-logos\/official-icons-2026-12-27.txt/);
});
