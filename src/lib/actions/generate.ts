import { createAction, Property } from '@activepieces/pieces-framework';
import { veoAuth } from '../auth';
import { veoClient } from '../common/client';

export const generate = createAction({
  name: 'generate_video',
  displayName: 'Create a video task',
  description: 'Submit one billable request for a video from a text prompt with veo31-fast. Use Get task to retrieve the result.',
  auth: veoAuth,
  props: {
    prompt: Property.LongText({
      displayName: 'Prompt',
      description: 'Describe the video to create.',
      required: true,
    }),
  },
  async run(context) {
    const prompt = context.propsValue.prompt.trim();
    if (!prompt) throw new Error('Enter a prompt.');
    const response = await veoClient.post({
      token: context.auth.secret_text,
      path: '/veo/videos',
      body: {
        action: "text2video",
        model: "veo31-fast",
        async: true,
        prompt,
      },
    });
    const taskId = veoClient.taskIdFromSubmission(response);
    if (!taskId) throw new Error('No task ID was returned. Check request history before submitting again.');
    return { task_id: taskId, status: 'pending', success: false };
  },
});
