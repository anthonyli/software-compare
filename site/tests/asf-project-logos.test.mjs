import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const logos=JSON.parse(read('site/src/lib/product-logo-sources.json'));
const links=JSON.parse(read('site/src/lib/product-logo-official-links.json'));
const records=[
  {
    "id": "apache-apisix",
    "source": "https://apisix.apache.org/assets/apisix.svg",
    "officialHref": "https://apisix.apache.org/",
    "name": "Apache APISIX",
    "wide": false,
    "sha256": "160adcceebb36e1e3d8536b94b5e84702d4d48c7156d14bddcf20d32e285089a",
    "originalSha256": "398dbfb6a113cd5633405dff22b88dadce29164ea8225563b8cd9341a70ddfc0",
    "category": "api-gateways"
  },
  {
    "id": "apache-avro",
    "source": "https://avro.apache.org/images/logo.svg",
    "officialHref": "https://avro.apache.org/",
    "name": "Apache Avro",
    "wide": false,
    "sha256": "2360e60bb8c4424a0645c1c5dd60306341083a8cb05d4b79babf1129cbb101f6",
    "originalSha256": "5056da849cfca958a9a58488570ec05fb1eaade1aaabde5b539ba8ca90f7a847",
    "category": "binary-serialization"
  },
  {
    "id": "netbeans",
    "source": "https://netbeans.apache.org/_/images/apache-netbeans.svg",
    "officialHref": "https://netbeans.apache.org/",
    "name": "Apache NetBeans",
    "wide": false,
    "sha256": "f8c8c7bac5f897e3e05026c55a2e03c39120d85394a616b5d17641265d3ce426",
    "originalSha256": "098f3f1b5095450e32a3ff9ed35dbb524d4eda94905c1af3d9e06a5e4e8471a1",
    "category": "code-editors"
  },
  {
    "id": "apache-nifi",
    "source": "https://nifi.apache.org/images/apache-nifi-drop-logo.svg",
    "officialHref": "https://nifi.apache.org/",
    "name": "Apache NiFi",
    "wide": false,
    "sha256": "c7873c7093b01ba34dc357cddb612355db8921c465a60cb2095375b50b0e5496",
    "originalSha256": "efeaac6ffbb56d18a4e1e3c6ecf519003e2e7187fb34a2c7b2f9930015877bcc",
    "category": "data-integration"
  },
  {
    "id": "apache-seatunnel",
    "source": "https://seatunnel.apache.org/image/logo.png",
    "officialHref": "https://seatunnel.apache.org/",
    "name": "Apache SeaTunnel",
    "wide": false,
    "sha256": "8b89743f9e7eb540cfa00ad5af465bb748751f6278d40c439d9bf6ac15296891",
    "originalSha256": "4aa61a5d3bec0451a44c6420fdcb24f15f44387c87c9cc7ec259b7dadaebaf6a",
    "category": "data-integration"
  },
  {
    "id": "apache-kafka",
    "source": "https://kafka.apache.org/logos/kafka-logo-no-text.png",
    "officialHref": "https://kafka.apache.org/",
    "name": "Apache Kafka",
    "wide": false,
    "sha256": "97c0d52383f620dac6628f415dfca4822a501c172f66a58ed0525d8b23437c48",
    "originalSha256": "df2ce05f139b6b4c198be544005b524667bc9f2c1adf2de485c9630e06611eef",
    "category": "message-brokers"
  },
  {
    "id": "apache-zookeeper",
    "source": "https://zookeeper.apache.org/images/logo.svg",
    "officialHref": "https://zookeeper.apache.org/",
    "name": "Apache ZooKeeper",
    "wide": false,
    "sha256": "4c0953d176db679974310b7efe54664b64b1e67650800cdae76be02960bf4b0b",
    "originalSha256": "e4940a9fb3829d152d2a455d9d4e01642e84741e5855ebb31d07b1f1fa8a15cc",
    "category": "service-discovery-config"
  },
  {
    "id": "guacamole",
    "source": "https://guacamole.apache.org/images/logos/guac-classic-logo.svg",
    "officialHref": "https://guacamole.apache.org/",
    "name": "Apache Guacamole",
    "wide": false,
    "sha256": "43e81da689af477379658ff1cb9c07863805d534a9015c6bcd5a2df012b23ad0",
    "originalSha256": "6af2f32b74041e5c7f2267857d04a6d19c90a4e5b4cd74a074c33f8921b61483",
    "category": "remote-desktop"
  },
  {
    "id": "apache-doris",
    "source": "https://doris.apache.org/images/logo-doris.svg",
    "officialHref": "https://doris.apache.org/",
    "name": "Apache Doris",
    "wide": true,
    "sha256": "eab0dba21c44eb7a827eadad9b186c1b63a6890a00fb5c53231e9378d16d43ae",
    "originalSha256": "6599bb7219e913283ea6dbdbb0d76f8d86cc328ab3d62e21c942e1ab55158f52",
    "category": "analytical-databases"
  },
  {
    "id": "apache-pulsar",
    "source": "https://pulsar.apache.org/img/logo-black.svg",
    "officialHref": "https://pulsar.apache.org/",
    "name": "Apache Pulsar",
    "wide": true,
    "sha256": "88c27b17e6974b5edb1e11534fa2e11cf0a658bb7c6805dbbd4931014d47eaaa",
    "originalSha256": "06bb49569c37dbf4bd7bdf48b503b9fe9a29a83684065b8540bb6dff94a8de4f",
    "category": "message-brokers"
  }
];
test('ASF project artwork is the verified original, with corresponding official link and notice',()=>{
 const notice=read('site/public/licenses/product-logos/asf-project-links.txt').toString();
 const terms=read('site/src/pages/terms.astro').toString();
 assert.ok(terms.includes('/licenses/product-logos/asf-project-links.txt'));
 assert.ok(terms.includes('href={project.href} data-asf-project={project.name}') && terms.includes('href="https://www.apache.org/"') && terms.includes('data-asf-attribution'));
 for(const r of records){
  const c=JSON.parse(read('categories/'+r.category+'.json'));
  assert.ok(c.products.some(p=>p.id===r.id&&new URL(p.official_url).origin===new URL(r.officialHref).origin),r.id);
  assert.equal(logos[r.id],r.source);
  assert.deepEqual(links[r.id],{href:r.officialHref,name:r.name,wide:r.wide});
  assert.match(links[r.id].href,/^https:\/\/[a-z]+\.apache\.org\/$/);
  const b=read('site/public/product-logos/'+r.id+'.webp');
  assert.ok(b.length<=24*1024,r.id);
  assert.equal(createHash('sha256').update(b).digest('hex'),r.sha256);
  assert.ok([r.name,r.source,r.officialHref,r.sha256,r.originalSha256].every(v=>notice.includes(v)),r.id);
 }
});
test('enclosing links explicitly suppress link-only artwork',()=>{
 const component=read('site/src/components/ProductLogo.astro').toString();
 assert.ok(component.includes('!(embedded && official)'));
 assert.ok(component.includes('const LogoTag = linked ? "a" : "span"'));
 for(const [path,markup] of [
  ['site/src/pages/[...locale]/free-alternatives.astro','id={product.id} embedded'],
  ['site/src/pages/[...locale]/guides/adobe-workflow-alternatives.astro','id={product.id} size={28} embedded'],
  ['site/src/pages/workflows/[slug].astro','id={tool.id} embedded']
 ]) assert.ok(read(path).toString().includes(markup),path);
});
