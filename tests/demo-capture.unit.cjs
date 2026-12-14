/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
(async () => {
  const { discoverReadActions } = await import('../scripts/demo-capture.mjs');
  const actions = new Map();
  const reference = (id, name) => `(0,r.createServerReference)("${id}",r.callServer,void 0,r.findSourceMapURL,"${name}")`;
  const read = 'a'.repeat(40), write = 'b'.repeat(40), ai = 'c'.repeat(40);
  discoverReadActions([reference(write, 'respondToRevisionAction'), reference(read, 'readRevisionsAction'), reference(ai, 'getAdminInterpretationAction')].join(','), actions);
  assert.deepEqual([...actions], [[read, 'readRevisionsAction']]);
  discoverReadActions(reference('not-an-id', 'readRevisionsAction'), actions);
  assert.equal(actions.size, 1);
  discoverReadActions(reference('d'.repeat(40), 'readRevisionsActionExtra'), actions);
  assert.equal(actions.size, 1);
  console.log('Read-action discovery: exact reviewed read accepted; mutation, AI generation and malformed references rejected.');
})().catch(() => { process.exitCode = 1; });
