import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url));
const json=p=>JSON.parse(read(p));
const records=[
  {
    "id": "datagrip",
    "category": "database-clients",
    "name": "DataGrip",
    "ext": "png",
    "source": "https://resources.jetbrains.com/storage/products/company/brand/logos/DataGrip_icon.png",
    "sha256": "783511c70640d8b99159f5c2472e9d6fdca12aeec6f50e35afbda9c09efab7f1",
    "preparedSha256": "783511c70640d8b99159f5c2472e9d6fdca12aeec6f50e35afbda9c09efab7f1",
    "dimensions": [
      256,
      256
    ],
    "link": {
      "href": "https://www.jetbrains.com/",
      "name": "DataGrip",
      "wide": false,
      "treatment": "jetbrains-icon"
    },
    "productOfficialUrl": "https://www.jetbrains.com/datagrip/"
  },
  {
    "id": "intellij-idea",
    "category": "code-editors",
    "name": "IntelliJ IDEA",
    "ext": "png",
    "source": "https://resources.jetbrains.com/storage/products/company/brand/logos/IntelliJ_IDEA_icon.png",
    "sha256": "694e45fe3bf85c01a00a296656e87f296984455259f5db6275365c0d17f7edac",
    "preparedSha256": "694e45fe3bf85c01a00a296656e87f296984455259f5db6275365c0d17f7edac",
    "dimensions": [
      256,
      256
    ],
    "link": {
      "href": "https://www.jetbrains.com/",
      "name": "IntelliJ IDEA",
      "wide": false,
      "treatment": "jetbrains-icon"
    },
    "productOfficialUrl": "https://www.jetbrains.com/idea/"
  },
  {
    "id": "jetbrains-rider",
    "category": "mobile-development-ides",
    "name": "Rider",
    "ext": "png",
    "source": "https://resources.jetbrains.com/storage/products/company/brand/logos/Rider_icon.png",
    "sha256": "a51475b8bab2b52c0dc9d3d546fdc571b4b72cc53b99cdab89d5b4ad47b1d7d7",
    "preparedSha256": "a51475b8bab2b52c0dc9d3d546fdc571b4b72cc53b99cdab89d5b4ad47b1d7d7",
    "dimensions": [
      256,
      256
    ],
    "link": {
      "href": "https://www.jetbrains.com/",
      "name": "Rider",
      "wide": false,
      "treatment": "jetbrains-icon"
    },
    "productOfficialUrl": "https://www.jetbrains.com/rider/"
  },
  {
    "id": "apache-airflow",
    "category": "pipeline-orchestration",
    "name": "Apache Airflow",
    "ext": "webp",
    "source": "https://airflow.apache.org/images/airflow-icon.svg",
    "sha256": "5ef09e84bc3ec931468369b388e9be65fd68fd93c09e53f73b15f295f67f60e3",
    "preparedSha256": "1ee65564bc8a254960a9c62a2a6e6106aac057d5038f0c9945d6956b22960ad4",
    "dimensions": [
      128,
      128
    ],
    "link": {
      "href": "https://airflow.apache.org/",
      "name": "Apache Airflow",
      "wide": false,
      "treatment": "airflow-clearance"
    },
    "productOfficialUrl": "https://airflow.apache.org/"
  },
  {
    "id": "apache-solr",
    "category": "search-engines",
    "name": "Apache Solr",
    "ext": "webp",
    "source": "https://solr.apache.org/theme/images/identity/Solr_Logo_on_white.png",
    "sha256": "c84fa61a49106357cd89df0977c1c2566864f0b2c352190bd22aed5ba7c007c7",
    "preparedSha256": "b344bda9a93318ab17ab35109fbd460c0e34296c2a362aec23f6eb2a81e71662",
    "dimensions": [
      128,
      128
    ],
    "link": {
      "href": "https://solr.apache.org/",
      "name": "Apache Solr",
      "wide": true,
      "treatment": "wide-identity"
    },
    "productOfficialUrl": "https://solr.apache.org/"
  },
  {
    "id": "apache-jmeter",
    "category": "performance-test-tools",
    "name": "Apache JMeter",
    "ext": "webp",
    "source": "https://jmeter.apache.org/images/logo.svg",
    "sha256": "e4285a130105c156de3b1a7e955c89035bf6b8baaa978ff5c9d9898408c869a5",
    "preparedSha256": "53872e9105fa712ef051cb08b536f0a3a22d0e14c57258a19f8a3015276cf6e0",
    "dimensions": [
      128,
      128
    ],
    "link": {
      "href": "https://jmeter.apache.org/",
      "name": "Apache JMeter",
      "wide": true,
      "treatment": "wide-identity"
    },
    "productOfficialUrl": "https://jmeter.apache.org/"
  },
  {
    "id": "apache-hbase",
    "category": "wide-column-databases",
    "name": "Apache HBase",
    "ext": "webp",
    "source": "https://hbase.apache.org/images/logo.svg",
    "sha256": "3ae1490040a25c91643636636ab713c7ffb437b6e4efa207d77366d930c3fda4",
    "preparedSha256": "0733817c6757aae6178c2c711e504067e3860b3eb752ae6b37a9a6916d2b2d68",
    "dimensions": [
      128,
      128
    ],
    "link": {
      "href": "https://hbase.apache.org/",
      "name": "Apache HBase",
      "wide": true,
      "treatment": "wide-identity"
    },
    "productOfficialUrl": "https://hbase.apache.org/"
  },
  {
    "id": "apache-superset",
    "category": "business-intelligence",
    "name": "Apache Superset",
    "ext": "webp",
    "source": "https://superset.apache.org/img/superset-logo-horiz.svg",
    "sha256": "b439797de0bbd2cd2d04a47d2ae9069ab3db508a11a36ffc4b1e1c7cc041300c",
    "preparedSha256": "3df54b1b106cc2045e125aa8f95ab6dfdbf5c53b2aa8bd8acc303470b82e5551",
    "dimensions": [
      128,
      128
    ],
    "link": {
      "href": "https://superset.apache.org/",
      "name": "Apache Superset",
      "wide": true,
      "treatment": "wide-identity"
    },
    "productOfficialUrl": "https://superset.apache.org/"
  },
  {
    "id": "apache-couchdb",
    "category": "document-databases",
    "name": "Apache CouchDB",
    "ext": "webp",
    "source": "https://couchdb.apache.org/image/logo@2x.png",
    "sha256": "07303bc483c4c8c73360b585a60fcab2efb81ff61f7fca26ca30d7acdb085672",
    "preparedSha256": "e822adce6d866d8f36ebc4e18eb6f217583b38a5fe8f17ac1e1f29d991483ed9",
    "dimensions": [
      128,
      128
    ],
    "link": {
      "href": "https://couchdb.apache.org/",
      "name": "Apache CouchDB",
      "wide": true,
      "treatment": "wide-identity"
    },
    "productOfficialUrl": "https://couchdb.apache.org/"
  },
  {
    "id": "apache-dubbo",
    "category": "rpc-frameworks",
    "name": "Apache Dubbo",
    "ext": "webp",
    "source": "https://dubbo.apache.org/imgs/nav_logo2.png",
    "sha256": "2ecb3b002db719be205cddc455886729bb9149aa6f74890cb884f1204e7ebebd",
    "preparedSha256": "6ba72200ceeec5838b15a9e26993491dd0a5fa576432f59efe6bd8f87112e12e",
    "dimensions": [
      128,
      128
    ],
    "link": {
      "href": "https://dubbo.apache.org/",
      "name": "Apache Dubbo",
      "wide": true,
      "treatment": "wide-identity"
    },
    "productOfficialUrl": "https://dubbo.apache.org/"
  },
  {
    "id": "apache-druid",
    "category": "analytical-databases",
    "name": "Apache Druid",
    "ext": "webp",
    "source": "https://www.apache.org/logos/res/druid/default.png",
    "sha256": "281dc660ac5d938c01b9a3558034e675383b8f2faba1709449a604491f91ccae",
    "preparedSha256": "db9a58bd1cce49c8bf727190d2fd7bf6d6ae40412cb5aeaafa17585918801f23",
    "dimensions": [
      128,
      128
    ],
    "link": {
      "href": "https://druid.apache.org/",
      "name": "Apache Druid",
      "wide": true,
      "treatment": "wide-identity"
    },
    "productOfficialUrl": "https://druid.apache.org/"
  },
  {
    "id": "apache-pinot",
    "category": "analytical-databases",
    "name": "Apache Pinot",
    "ext": "webp",
    "source": "https://www.apache.org/logos/res/pinot/default.png",
    "sha256": "4f728dcc09b3476d7dbdb74ada17d1db6a65b8e02feaf4922e63c8cb98f952bd",
    "preparedSha256": "234e8478c7cec9569884282f0abf9f05889aeb501be083af40729e000435450b",
    "dimensions": [
      128,
      128
    ],
    "link": {
      "href": "https://pinot.apache.org/",
      "name": "Apache Pinot",
      "wide": false
    },
    "productOfficialUrl": "https://pinot.apache.org/"
  },
  {
    "id": "apache-rocketmq",
    "category": "message-brokers",
    "name": "Apache RocketMQ",
    "ext": "webp",
    "source": "https://www.apache.org/logos/res/rocketmq/default.png",
    "sha256": "bc1b47f0ef80b1ef241f765f5db56afb4569b994f4a1d9ae7fe7c32e81f271ca",
    "preparedSha256": "c966f15bca3277c82e5ef313cc5e1e026736004c82941d0d82ceab2bc62b429b",
    "dimensions": [
      128,
      128
    ],
    "link": {
      "href": "https://rocketmq.apache.org/",
      "name": "Apache RocketMQ",
      "wide": false
    },
    "productOfficialUrl": "https://rocketmq.apache.org/"
  },
  {
    "id": "apache-cassandra",
    "category": "wide-column-databases",
    "name": "Apache Cassandra",
    "ext": "webp",
    "source": "https://www.apache.org/logos/res/cassandra/default.png",
    "sha256": "7329d82557acd014d49743899279a02d456657633f82773b8214e730c653991b",
    "preparedSha256": "b9deb50e8ea88f5cdbc7ab02abb554cf8650d7b47f2c092c197a6c8707497384",
    "dimensions": [
      128,
      128
    ],
    "link": {
      "href": "https://cassandra.apache.org/",
      "name": "Apache Cassandra",
      "wide": false
    },
    "productOfficialUrl": "https://cassandra.apache.org/"
  },
  {
    "id": "apache-httpd",
    "category": "http-web-servers",
    "name": "Apache HTTP Server",
    "ext": "webp",
    "source": "https://www.apache.org/logos/res/httpd/default.png",
    "sha256": "2d4504682676f6a519b50e32ffbb53a8d5845f181874d95b066faeb551aefe12",
    "preparedSha256": "e46e23c0c6e50244d60ded1e11620b0aa9ec17d2ebf0a8df02535810d0d3840f",
    "dimensions": [
      128,
      128
    ],
    "link": {
      "href": "https://httpd.apache.org/",
      "name": "Apache HTTP Server",
      "wide": true,
      "treatment": "wide-identity"
    },
    "productOfficialUrl": "https://httpd.apache.org/"
  }
];
test('batch 20 adds 15 exact official product marks and maintains publisher terms',()=>{
 const sources=json('site/src/lib/product-logo-sources.json'), originals=json('site/src/lib/product-logo-original-png.json'), links=json('site/src/lib/product-logo-official-links.json');
 const terms=read('site/src/pages/terms.astro').toString();
 for(const r of records){
  const product=json('categories/'+r.category+'.json').products.find(p=>p.id===r.id);
  assert.equal(product.official_url,r.productOfficialUrl,r.id);
  assert.equal(sources[r.id],r.source,r.id);
  assert.deepEqual(links[r.id],r.link,r.id);
  const bytes=read('site/public/product-logos/'+r.id+'.'+r.ext);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),r.preparedSha256,r.id);
  const isJB=r.ext==='png';
  const notice=read('site/public/licenses/product-logos/'+(isJB?'jetbrains-product-icons.txt':'asf-project-links.txt')).toString();
  for(const value of [r.source,r.link.href,r.sha256,r.preparedSha256,r.name]) assert.ok(notice.includes(value),r.id+' '+value);
  if(isJB){
   assert.equal(originals[r.id],r.sha256,r.id);
   assert.equal(r.sha256,r.preparedSha256);
   assert.equal(r.link.href,'https://www.jetbrains.com/');
   assert.equal(bytes.readUInt32BE(16),256);assert.equal(bytes.readUInt32BE(20),256);
   assert.ok(terms.includes('Copyright © 2026 JetBrains s.r.o. '+r.name+' and the '+r.name+' logo are trademarks of JetBrains s.r.o.'));
  }else{
   assert.equal(originals[r.id],undefined,r.id);
   assert.match(r.link.href,/^https:\/\/[a-z]+\.apache\.org\/$/);
  }
 }
 assert.ok(terms.includes('data-jetbrains-attribution'));
 assert.ok(terms.includes('/licenses/product-logos/jetbrains-product-icons.txt'));
});
