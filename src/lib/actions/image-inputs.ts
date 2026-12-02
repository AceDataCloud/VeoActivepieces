import { createAction, Property } from '@activepieces/pieces-framework';
import { veoAuth } from '../auth';
import { veoClient } from '../common/client';
import { checkModel, imageUrls, model, optionalResolution } from './options';

const referenceImages = (maximum: number) => Property.LongText({
  displayName: 'Reference image URLs', required: true,
  description: `Provide 1 to ${maximum} accessible HTTP(S) URLs, one per line or as a JSON array. Use only material you are authorized to use.`,
});
const prompt = Property.LongText({ displayName: 'Prompt', required: false, description: 'Optional instructions for the generated video.' });
const resolution = Property.StaticDropdown({
  displayName: 'Resolution', required: false,
  description: 'Optional; output format and resolution may change price.',
  options: { options: ['1080p', 'gif'].map((value) => ({ label: value, value })) },
});
const translation = Property.Checkbox({ displayName: 'Translate prompt', required: false, defaultValue: false });

export const imageToVideo = createAction({
  name: 'image_to_video', displayName: 'Create Veo video from frames',
  description: 'Use one first-frame image or first and last frames; submit one video task.', auth: veoAuth,
  props: {
    imageUrls: referenceImages(2), prompt, model,
    aspectRatio: Property.StaticDropdown({ displayName: 'Aspect ratio', required: false,
      options: { options: ['16:9', '9:16'].map((value) => ({ label: value, value })) } }),
    resolution, translation,
  },
  async run(context) {
    const values = context.propsValue;
    const images = imageUrls(values.imageUrls, 2);
    const selected = checkModel(values.model);
    const ratio = values.aspectRatio;
    if (ratio && !['16:9', '9:16'].includes(ratio)) throw new Error('Select 16:9 or 9:16.');
    const output = optionalResolution(values.resolution, false);
    const instructions = values.prompt?.trim();
    return veoClient.submit(context.auth.secret_text, {
      action: 'image2video', model: selected, image_urls: images, async: true,
      ...(instructions ? { prompt: instructions } : {}),
      ...(ratio ? { aspect_ratio: ratio } : {}),
      ...(output ? { resolution: output } : {}),
      ...(values.translation ? { translation: true } : {}),
    });
  },
});

export const ingredientsToVideo = createAction({
  name: 'ingredients_to_video', displayName: 'Create Veo video from reference images',
  description: 'Combine one to three reference images using Veo 3.1 Fast Ingredients.', auth: veoAuth,
  props: { imageUrls: referenceImages(3), prompt, resolution, translation },
  async run(context) {
    const values = context.propsValue;
    const images = imageUrls(values.imageUrls, 3);
    const output = optionalResolution(values.resolution, false);
    const instructions = values.prompt?.trim();
    return veoClient.submit(context.auth.secret_text, {
      action: 'ingredients2video', model: 'veo31-fast-ingredients', image_urls: images, async: true,
      ...(instructions ? { prompt: instructions } : {}),
      ...(output ? { resolution: output } : {}),
      ...(values.translation ? { translation: true } : {}),
    });
  },
});
