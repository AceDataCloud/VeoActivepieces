const assert = require('node:assert/strict');
const test = require('node:test');
const { veo } = require('../dist/src/index.js');
const { veoClient } = require('../dist/src/lib/common/client.js');
const { generate } = require('../dist/src/lib/actions/generate.js');
const { imageToVideo, ingredientsToVideo } = require('../dist/src/lib/actions/image-inputs.js');
const catalog = require('./fixtures/public-catalog.json');
const auth = { secret_text: 'offline-only' };
const run = (action, propsValue) => action.run({ auth, propsValue });

test('current public models and image modes are available without changing the existing default', () => {
  const options = generate.props.model.options.options.map(item => item.value);
  assert.deepEqual(new Set([...options, 'veo31-fast-ingredients']), new Set(catalog.models));
  assert(['text2video', 'image2video', 'ingredients2video'].every(value => catalog.actions.includes(value)));
  assert.equal(generate.props.model.defaultValue, 'veo31-fast');
});

test('image mode preserves the first and last frame, model and optional controls', async (t) => {
  const post = t.mock.method(veoClient, 'post', async () => ({ task_id: 'image-task' }));
  const result = await run(imageToVideo, { imageUrls:'["https://example.test/first.png","https://example.test/last.png"]',
    prompt:'  Animate  ',model:'veo31',aspectRatio:'9:16',resolution:'1080p',translation:true });
  assert.deepEqual(result, { task_id:'image-task', status:'pending', success:false });
  assert.equal(post.mock.callCount(), 1);
  assert.deepEqual(post.mock.calls[0].arguments[0], { token:'offline-only', path:'/veo/videos', body:{
    action:'image2video',model:'veo31',image_urls:['https://example.test/first.png','https://example.test/last.png'],
    async:true,prompt:'Animate',aspect_ratio:'9:16',resolution:'1080p',translation:true } });
});

test('ingredient mode sends 1–3 images with the required model even without a prompt', async (t) => {
  const post = t.mock.method(veoClient, 'post', async () => ({ task_id:'ingredient-task' }));
  await run(ingredientsToVideo, { imageUrls:'https://example.test/a.png\nhttps://example.test/b.png\nhttps://example.test/c.png' });
  assert.deepEqual(post.mock.calls[0].arguments[0].body, { action:'ingredients2video',model:'veo31-fast-ingredients',
    image_urls:['https://example.test/a.png','https://example.test/b.png','https://example.test/c.png'],async:true });
});

test('unsupported models, 4K combinations and invalid references never submit', async (t) => {
  const post = t.mock.method(veoClient, 'post', async () => ({ task_id:'task' }));
  for (const props of [
    { imageUrls:'' }, { imageUrls:'file:///tmp/a' }, { imageUrls:'https://u:p@example.test/a' },
    { imageUrls:'https://example.test/a\nhttps://example.test/b\nhttps://example.test/c' },
    { imageUrls:'https://example.test/a', model:'veo31-fast-ingredients' },
    { imageUrls:'https://example.test/a', resolution:'4k' }, { imageUrls:'https://example.test/a', aspectRatio:'1:1' },
  ]) await assert.rejects(run(imageToVideo, props));
  await assert.rejects(run(ingredientsToVideo, { imageUrls:'https://example.test/a\nhttps://example.test/b\nhttps://example.test/c\nhttps://example.test/d' }));
  await assert.rejects(run(generate, { prompt:'test',model:'veo31-fast',resolution:'4k' }), /4K/);
  assert.equal(post.mock.callCount(), 0);
});

test('text-to-video keeps the old workflow and permits documented 4K model', async (t) => {
  const post = t.mock.method(veoClient, 'post', async () => ({ task_id:'task' }));
  await run(generate, { prompt:'  test  ' });
  await run(generate, { prompt:'test',model:'veo31',resolution:'4k' });
  assert.deepEqual(post.mock.calls[0].arguments[0].body, { action:'text2video',model:'veo31-fast',async:true,prompt:'test' });
  assert.deepEqual(post.mock.calls[1].arguments[0].body, { action:'text2video',model:'veo31',async:true,prompt:'test',resolution:'4k' });
});

test('empty or ambiguous submissions are never retried', async (t) => {
  const post = t.mock.method(veoClient, 'post', async () => ({}));
  await assert.rejects(run(imageToVideo, { imageUrls:'https://example.test/a' }), /request history/);
  post.mock.mockImplementation(async () => { throw new Error('HTTP 429'); });
  await assert.rejects(run(ingredientsToVideo, { imageUrls:'https://example.test/a' }), /429/);
  assert.equal(post.mock.callCount(), 2);
});

test('lookup rejects mismatched task or trace and finished tasks without a video', () => {
  assert.throws(() => veoClient.normalizeTask({ taskId:'original',body:{ id:'original',finished_at:1,response:{task_id:'other',data:[{video_url:'https://example.test/video.mp4'}]} } }), /original task/);
  assert.throws(() => veoClient.normalizeTask({ taskId:'original',body:{ id:'original',trace_id:'one',finished_at:1,response:{trace_id:'two',data:[{video_url:'https://example.test/video.mp4'}]} } }), /original task trace/);
  assert.throws(() => veoClient.normalizeTask({ taskId:'original',body:{ id:'original',finished_at:1,response:{success:true,data:[]} } }), /no final video/);
  const pending = veoClient.normalizeTask({ taskId:'original',body:{ id:'original',response:{data:[{state:'succeeded',video_url:'https://example.test/preview.mp4'}]} } });
  assert.equal(pending.status, 'pending'); assert.deepEqual(pending.media_urls, []); assert.doesNotMatch(JSON.stringify(pending.result), /preview/);
  assert(veo.getAction('image_to_video') && veo.getAction('ingredients_to_video'));
});

test('all examples keep empty credentials, no retry and the same task mapping', () => {
  for (const [file, name] of [['veo-quickstart.json','generate_video'],
    ['veo-frames-quickstart.json','image_to_video'], ['veo-ingredients-quickstart.json','ingredients_to_video']]) {
    const flow = require('../examples/' + file);
    const first = flow.flows[0].trigger.nextAction;
    assert.equal(first.settings.actionName, name);
    assert.equal(first.nextAction.settings.input.taskId, "{{step_1['output']['task_id']}}");
    for (const step of [first, first.nextAction]) {
      assert.equal(step.settings.pieceVersion, require('../package.json').version);
      assert.equal(step.settings.input.auth, '');
      assert.equal(step.settings.errorHandlingOptions.retryOnFailure.value, false);
      assert(veo.getAction(step.settings.actionName));
    }
  }
});
