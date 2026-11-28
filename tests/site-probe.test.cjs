const { test } = require('node:test');
const assert = require('node:assert/strict');
const mod = import('../src/lib/site-probe.mjs');
test('public URL validation and special-use addresses', async () => {
  const m = await mod;
  assert.equal(m.parsePublicUrl('example.com/path').href, 'https://example.com/path');
  for (const x of ['http://127.1','http://2130706433','http://[::1]','http://localhost','http://foo.internal','http://user:pass@example.com','http://example.com:8080','file:///etc/passwd','http://example.com\\@127.0.0.1']) assert.equal(m.parsePublicUrl(x),null,x);
  for (const ip of ['0.0.0.0','10.0.0.1','100.64.0.1','127.0.0.1','169.254.169.254','172.31.0.1','192.168.0.1','192.0.2.1','198.18.0.1','203.0.113.1','224.0.0.1','168.63.129.16','::ffff:127.0.0.1']) assert.equal(m.publicIPv4(ip),false,ip);
  assert.equal(m.publicIPv4('8.8.8.8'),true);
});
test('redirect checks revalidate targets, detect loops and redact query values', async () => {
  const m = await mod;
  const signal = new AbortController().signal;
  let calls=0;
  const blocked=await m.traceRedirects('example.com',signal,false,async()=>{calls++;return {status:302,location:'http://127.0.0.1/'}});
  assert.equal(blocked.outcome,'blocked-target');assert.equal(calls,1);
  const loop=await m.traceRedirects('example.com',signal,false,async()=>({status:301,location:'/'}));
  assert.equal(loop.outcome,'loop');
  const complete=await m.traceRedirects('example.com',signal,false,async u=>u.pathname==='/'?{status:302,location:'/next?private=hidden'}:{status:200,location:''});
  assert.equal(complete.outcome,'complete');assert.equal(complete.steps.length,2);assert.ok(!JSON.stringify(complete.steps).includes('hidden'));
});
test('static metadata extraction ignores comments, scripts and quoted >', async () => {
  const m=await mod;
  const out=m.extractSeo('<html lang="en"><head><!--<title>Fake</title>--><script>const s="<h1>Fake</h1>"</script><title>A &amp; B</title><meta content="A > B" name="description"><link href="/page" rel="canonical"><meta name="robots" content="noindex"></head><body><h1>Real</h1></body>');
  assert.equal(out.title,'A & B');assert.equal(out.description,'A > B');assert.equal(out.canonical,'/page');assert.equal(out.robots,'noindex');assert.equal(out.h1Count,1);assert.equal(out.lang,'en');
});
