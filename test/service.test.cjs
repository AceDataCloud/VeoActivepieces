const test = require('node:test');
const assert = require('node:assert/strict');
const transport = require('../dist/src/lib/secure-http').httpClient;
const piece = require('../dist/src').veo;
const client = require('../dist/src/lib/common/client').veoClient;
const expected = {"action": "text2video", "model": "veo31-fast", "async": true};

test('four native actions, a service theme, and a channel-specific connection', () => {
  const view = piece.metadata();
  assert.equal(view.displayName, 'Veo');
  assert.equal(view.logoUrl, 'https://cdn.acedata.cloud/8nxyy9.jpg');
  assert.deepEqual(Object.keys(view.actions).sort(), ['generate_video', 'image_to_video', 'ingredients_to_video', 'get_task'].sort());
  assert.match(JSON.stringify(view.auth), /utm_source=activepieces/);
});

test('creation sends one asynchronous request then lookup retrieves that exact task', async (t) => {
  const calls = [];
  t.mock.method(transport, 'sendRequest', async (request) => {
    calls.push(request);
    if (calls.length === 1) return { body: { task_id: 'sample-task' } };
    return { body: { id: 'sample-task', finished_at: '2026-01-01T00:00:00Z', response: {
      success: true, data: [{ video_url: 'https://example.com/asset' }]
    } } };
  });
  const auth = { secret_text: 'offline-fixture' };
  const submission = await piece.actions().generate_video.run({ auth, propsValue: { prompt: '  A quiet lake  ' } });
  assert.equal(submission.task_id, 'sample-task');
  assert.equal(calls[0].url, 'https://api.acedata.cloud/veo/videos');
  assert.equal(calls[0].retries, 0);
  assert.deepEqual(calls[0].body, { ...expected, prompt: 'A quiet lake' });
  assert.equal(calls[0].headers.Authorization, 'Bearer offline-fixture');
  const result = await piece.actions().get_task.run({ auth, propsValue: { taskId: submission.task_id } });
  assert.equal(calls.length, 2);
  assert.equal(calls[1].url, 'https://api.acedata.cloud/veo/tasks');
  assert.deepEqual(calls[1].body, { action: 'retrieve', id: submission.task_id });
  assert.equal(result.status, 'succeeded');
  assert.deepEqual(result.media_urls, ['https://example.com/asset']);
});

test('pending previews are not final, errors stay failed, and mismatched IDs reject', () => {
  const taskId = 'sample-task';
  const pending = client.normalizeTask({ taskId, body: { id: taskId, finished_at: null,
    response: { data: [{ video_url: 'https://example.com/preview' }] } } });
  assert.equal(pending.status, 'pending');
  assert.deepEqual(pending.media_urls, []);
  assert.doesNotMatch(JSON.stringify(pending.result), /preview/);
  const failed = client.normalizeTask({ taskId, body: { id: taskId, status: 'failed',
    response: {success:false, error:'unavailable'} } });
  assert.equal(failed.status, 'failed');
  assert.throws(() => client.normalizeTask({ taskId, body: { id: 'wrong' } }), /No matching task/);
});

test('an empty prompt is rejected before any request', async () => {
  await assert.rejects(piece.actions().generate_video.run({ auth: { secret_text: 'offline-fixture' }, propsValue: { prompt: ' ' } }), /Enter a prompt/);
});
