import { createAction, Property } from '@activepieces/pieces-framework';
import { veoAuth } from '../auth';
import { veoClient } from '../common/client';
import { checkModel, model, optionalResolution } from './options';

export const generate = createAction({
  name: 'generate_video',
  displayName: 'Create a video task',
  description: 'Submit one billable request for a video from a text prompt. Use Get task to retrieve the result.',
  auth: veoAuth,
  props: {
    prompt: Property.LongText({
      displayName: 'Prompt',
      description: 'Describe the video to create.',
      required: true,
    }),
    model,
    resolution: Property.StaticDropdown({ displayName: 'Resolution', required: false,
      description: 'Optional; 4K requires the veo31 model and may cost more.',
      options: { options: ['1080p', 'gif', '4k'].map((value) => ({ label: value, value })) } }),
    translation: Property.Checkbox({ displayName: 'Translate prompt', required: false, defaultValue: false }),
  },
  async run(context) {
    const prompt = context.propsValue.prompt.trim();
    if (!prompt) throw new Error('Enter a prompt.');
    const selected = checkModel(context.propsValue.model);
    const resolution = optionalResolution(context.propsValue.resolution, true);
    if (resolution === '4k' && selected !== 'veo31') throw new Error('4K is only supported for text-to-video with veo31.');
    return veoClient.submit(context.auth.secret_text, {
      action: 'text2video', model: selected, async: true, prompt,
      ...(resolution ? { resolution } : {}),
      ...(context.propsValue.translation ? { translation: true } : {}),
    });
  },
});
