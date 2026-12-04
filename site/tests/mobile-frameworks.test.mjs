import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));const c=read('categories/mobile-frameworks.json'),en={...read('site/src/i18n/content-en.json'),...read('site/src/i18n/public-content-en.json')};
test('Mobile frameworks preserve core vs ecosystem and local toolchain boundaries',()=>{
 const [f,r]=c.products;assert.deepEqual(c.products.map(p=>p.id),['flutter','react-native','compose-multiplatform','dotnet-maui','tauri','capacitor','nativescript','ionic-framework','expo','uni-app-x','taro','dioxus','flet','lynx','kivy','fyne','gio','slint']);assert.equal(f.license,'BSD-3-Clause');assert.equal(r.license,'MIT');assert.equal(r.github_url,'https://github.com/react/react-native');
 assert.equal(f.features.web_target.value,'yes');assert.equal(r.features.web_target.value,'partial');assert.equal(r.features.desktop_target.value,'partial');assert.match(r.free_tier_limits,/树外项目/);assert.match(r.free_tier_limits,/Xcode\/macOS/);assert.match(f.free_tier_limits,/不是向已发布应用/);assert.match(c.notes,/开发宿主/);
 for(const p of c.products){assert.equal(p.open_source,p.id!=='uni-app-x');assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4);assert(!p.platforms.includes('iOS'));for(const k of ['github_stars','latest_release','latest_release_date','maintenance_status'])assert.equal(p[k],null);}
});
test('Mobile framework Chinese strings have English translations',()=>{const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];for(const s of strings(c).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(en[s],s);});
test('Compose Multiplatform separates stable UI targets, web beta and desktop-only hot reload',()=>{
 const p=c.products.find(p=>p.id==='compose-multiplatform');
 assert.equal(p.license,'Apache-2.0');
 assert.equal(p.github_url,'https://github.com/JetBrains/compose-multiplatform');
 assert.equal(p.features.mobile_targets.value,'yes');
 assert.equal(p.features.desktop_target.value,'yes');
 assert.equal(p.features.native_api.value,'yes');
 assert.match(p.features.native_api.note,/平台专属/);
 assert.equal(p.features.web_target.value,'partial');
 assert.match(p.features.web_target.note,/Kotlin\/Wasm.*Beta/);
 assert.equal(p.features.live_refresh.value,'partial');
 assert.match(p.features.live_refresh.note,/桌面 JVM/);
 assert.match(p.free_tier_limits,/macOS 与 Xcode/);
});
test('.NET MAUI separates the Linux host and the embedded Blazor UI from deploy targets',()=>{
 const p=c.products.find(p=>p.id==='dotnet-maui');
 assert.equal(p.license,'MIT');
 assert.equal(p.features.mobile_targets.value,'yes');
 assert.equal(p.features.desktop_target.value,'yes');
 assert.match(p.features.desktop_target.note,/WinUI 3.*Mac Catalyst.*Linux 不是官方桌面目标/);
 assert(p.platforms.includes('Linux'));
 assert.match(p.free_tier_limits,/Linux 可作为 Android 开发宿主/);
 assert.match(p.free_tier_limits,/iOS 本地构建需 macOS 与 Xcode/);
 assert.equal(p.features.web_target.value,'no');
 assert.match(p.features.web_target.note,/WebView.*不是独立浏览器部署/);
 assert.equal(p.features.live_refresh.value,'yes');
 assert.match(p.features.live_refresh.note,/Debug.*不重载 C#/);
 assert.equal(p.features.native_api.value,'yes');
});
test('Tauri 2 targets native packages, not a standalone browser runtime',()=>{
 const p=c.products.find(p=>p.id==='tauri');
 assert.equal(p.license,'MIT OR Apache-2.0');
 assert.deepEqual(p.platforms,['Windows','macOS','Linux']);
 assert.deepEqual(Object.values(p.features).map(f=>f.value),['yes','yes','yes','no','yes']);
 assert.match(p.features.mobile_targets.note,/Android WebView.*WebKit/);
 assert.match(p.features.live_refresh.note,/开发服务器.*不等于原生代码/);
 assert.match(p.features.native_api.note,/Kotlin\/Java.*Swift/);
 assert.match(p.features.web_target.note,/不是独立浏览器部署目标/);
 assert.match(p.free_tier_limits,/macOS 与 Xcode/);
 assert(p.sources.some(source=>source.endsWith('/tauri-v2.12.7')));
});

test('Capacitor 8 supports standalone browser/PWA without promising desktop packaging or plugin parity',()=>{
 const p=c.products.find(p=>p.id==='capacitor');
 const tauri=c.products.find(p=>p.id==='tauri');
 assert.equal(p.license,'MIT');
 assert.deepEqual(p.platforms,['Windows','macOS','Linux']);
 assert.deepEqual(Object.values(p.features).map(f=>f.value),['yes','yes','yes','yes','no']);
 assert.deepEqual([tauri.features.web_target.value,tauri.features.desktop_target.value],['no','yes']);
 assert.match(p.free_tier_limits,/Node[.]js 22[+].*Android Studio.*macOS 与 Xcode/);
 assert.match(p.features.live_refresh.note,/开发服务器.*不是原生代码热替换/);
 assert.match(p.features.native_api.note,/浏览器端实现因插件而异/);
 assert.match(p.features.web_target.note,/独立浏览器部署.*PWA/);
 assert.match(p.features.desktop_target.note,/没有官方原生桌面应用目标/);
 assert(p.sources.some(source=>source.endsWith('/8.6.2')));
});

test('NativeScript 9.1 distinguishes native mobile UI, browser code sharing, and windowing',()=>{
 const p=c.products.find(p=>p.id==='nativescript');
 assert.equal(p.license,'MIT');
 assert.deepEqual(Object.values(p.features).map(f=>f.value),['yes','yes','yes','partial','no']);
 assert.match(en[p.free_tier_limits],/Local iOS builds require macOS and Xcode/);
 assert.match(en[p.features.live_refresh.note],/Vite 8.*without restarting the process/);
 assert.match(en[p.features.web_target.note],/separate web build/);
 assert.match(en[p.features.desktop_target.note],/does not create desktop-native installers/);
});

test('Ionic distinguishes its web UI from Capacitor runtime and Appflow services',()=>{
 const p=c.products.find(p=>p.id==='ionic-framework');
 assert.equal(p.license,'MIT');
 assert.deepEqual(Object.values(p.features).map(f=>f.value),['yes','yes','yes','yes','no']);
 assert.match(en[p.price_summary],/Cloud services such as Appflow.*are separate/);
 assert.match(en[p.free_tier_limits],/Local iOS builds require macOS and Xcode/);
 assert.match(en[p.features.mobile_targets.note],/WebView rather than mapping to native widgets/);
 assert.match(en[p.features.live_refresh.note],/does not update published apps/);
});

test('Expo separates the MIT framework, Expo Go, custom builds and optional EAS',()=>{
 const p=c.products.find(p=>p.id==='expo');
 assert.equal(p.license,'MIT');
 assert.deepEqual(Object.values(p.features).map(f=>f.value),['yes','yes','yes','yes','no']);
 assert.match(en[p.price_summary],/does not require buying EAS/);
 assert.match(en[p.free_tier_limits],/cannot load native code not bundled with it.*Local iOS builds require macOS and Xcode/);
 assert.match(en[p.features.native_api.note],/Swift or Kotlin.*development build/);
 assert.match(en[p.features.web_target.note],/standalone web app.*each native module/);
});

test('uni-app x distinguishes the published code license and platform-specific rendering',()=>{
 const p=c.products.find(p=>p.id==='uni-app-x');
 assert.equal(p.open_source,false);
 assert.equal(p.source_availability,'partial');
 assert.equal(p.source_repo_url,'https://github.com/dcloudio/uni-app/tree/uni-app-x');
 assert.match(en[p.license],/Apache-2[.]0.*published repository code only/);
 assert.deepEqual(Object.values(p.features).map(f=>f.value),['yes','yes','yes','yes','no']);
 assert.match(en[p.features.mobile_targets.note],/HarmonyOS.*Vapor.*WeChat and Alipay/);
 assert.match(en[p.features.web_target.note],/still runs in VDOM/);
 assert.match(en[p.features.live_refresh.note],/Native module and permission changes require rebuilding/);
 assert.match(en[p.free_tier_limits],/Linux CI.*separate limits and billing.*macOS and Xcode/);
});

test('Taro keeps mini-program, H5, and React Native routes distinct',()=>{
 const p=c.products.find(p=>p.id==='taro');
 assert.equal(p.license,'MIT');
 assert.deepEqual(Object.values(p.features).map(f=>f.value),['yes','yes','yes','yes','no']);
 assert.match(en[p.free_tier_limits],/macOS and Xcode.*Vue project/);
 assert.match(en[p.features.mobile_targets.note],/adapted React Native.*HarmonyOS has a separate/);
 assert.match(en[p.features.live_refresh.note],/Fast Refresh.*watch builds/);
});

test('Dioxus distinguishes natively compiled Rust from WebView and experimental rendering',()=>{
 const p=c.products.find(p=>p.id==='dioxus');
 assert.equal(p.license,'MIT OR Apache-2.0');
 assert.deepEqual(p.platforms,['Windows','macOS','Linux']);
 assert.match(en[p.summary],/compiled natively.*system WebView rather than using native widgets/);
 assert.match(en[p.free_tier_limits],/macOS, Xcode.*SDK and NDK.*WGPU renderer is experimental/);
 assert.match(en[p.features.live_refresh.note],/RSX UI supports hot reload.*Rust hot-patching in 0[.]7 is experimental/);
 assert.match(en[p.features.native_api.note],/Android JNI or iOS objc2.*per platform/);
 assert.match(en[p.features.web_target.note],/WebAssembly compatibility/);
});

test('Flet separates development reload, bundle rebuilding and web Python runtimes',()=>{
 const p=c.products.find(p=>p.id==='flet');
 assert.equal(p.license,'Apache-2.0');
 assert.deepEqual(p.platforms,['Windows','macOS','Linux']);
 assert.match(en[p.summary],/Python.*Flutter client/);
 assert.match(en[p.free_tier_limits],/Flutter SDK.*macOS and Xcode.*not every PyPI package/);
 assert.match(en[p.features.live_refresh.note],/reloads Python changes.*packaged app require rebuilding/);
 assert.match(en[p.features.native_api.note],/Dart and Flutter extensions/);
 assert.match(en[p.features.web_target.note],/Pyodide.*separately hosted server/);
});

test('Lynx distinguishes bundles and preview apps from shipping hosts', () => {
 const p = c.products.find(product => product.id === 'lynx');
 assert.equal(p.license, 'Apache-2.0');
 assert.match(p.free_tier_limits, /Lynx Explorer.*不.*发布.*应用宿主/);
 assert.match(p.features.mobile_targets.note, /HarmonyOS.*不是 APK 或 IPA/);
 assert.equal(p.features.web_target.value, 'yes');
 assert.match(p.features.web_target.note, /不会自动移植/);
 assert.equal(p.features.desktop_target.value, 'partial');
 assert.match(p.features.desktop_target.note, /Lynxtron.*macOS 和 Windows.*Linux/);
});

test('Kivy keeps Python packaging separate from browser and native bridge support', () => {
 const p = c.products.find(x => x.id === 'kivy');
 assert.equal(p.license, 'MIT');
 assert.match(p.summary, /Python.*OpenGL.*而非 Flutter/);
 assert.match(p.free_tier_limits, /Buildozer.*kivy-ios.*Xcode/);
 assert.match(p.features.native_api.note, /Pyjnius.*Pyobjus/);
 assert.equal(p.features.live_refresh.value, 'unknown');
 assert.equal(p.features.web_target.value, 'no');
});

test('Fyne separates Go toolchains, native capabilities and standalone browser packaging',()=>{
 const p=c.products.find(x=>x.id==='fyne');
 assert.equal(p.license,'BSD-3-Clause');
 assert.match(p.free_tier_limits,/v2\.8\.3.*Go 1\.22.*C 工具链/);
 assert.match(p.features.mobile_targets.note,/SDK\/NDK.*Mac 与 Xcode/);
 assert.equal(p.features.live_refresh.value,'unknown');
 assert.equal(p.features.native_api.value,'partial');
 assert.equal(p.features.web_target.value,'yes');
 assert.match(en[p.features.web_target.note],/standalone browser app with WebAssembly/);
 assert.equal(p.features.desktop_target.value,'yes');
});

test('Gio identifies its dual license and experimental browser target',()=>{
 const p=c.products.find(x=>x.id==='gio');
 assert.equal(p.license,'Unlicense OR MIT');
 assert.match(p.free_tier_limits,/v0\.10\.3.*Go 1\.24/);
 assert.match(p.features.mobile_targets.note,/APK.*Xcode.*IPA/);
 assert.equal(p.features.live_refresh.value,'unknown');
 assert.equal(p.features.native_api.value,'partial');
 assert.match(p.features.native_api.note,/AAR.*Framework/);
 assert.equal(p.features.web_target.value,'partial');
 assert.match(en[p.features.web_target.note],/experimental/);
 assert.equal(p.features.desktop_target.value,'yes');
});

test('Slint keeps the three licenses, mobile toolchains, and WebAssembly limits distinct', () => {
 const p = c.products.find(({ id }) => id === 'slint');
 assert.match(p.license, /GPL-3.0-only OR LicenseRef-Slint-Royalty-free-2.0 OR LicenseRef-Slint-Software-3.0/);
 assert.match(en[p.price_summary], /attribution on distribution, not embedded systems/);
 assert.match(p.free_tier_limits, /v1.19.1.*Rust 1.95/);
 assert.equal(p.features.mobile_targets.value, 'yes');
 assert.match(p.features.mobile_targets.note, /NDK.*Xcode.*签名/);
 assert.equal(p.features.live_refresh.value, 'partial');
 assert.equal(p.features.native_api.value, 'partial');
 assert.equal(p.features.web_target.value, 'partial');
 assert.match(en[p.features.web_target.note], /single window and no input method editor support/);
});
