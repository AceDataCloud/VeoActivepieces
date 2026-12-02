import { createPiece } from '@activepieces/pieces-framework';
import { veoAuth } from './lib/auth';
import { generate } from './lib/actions/generate';
import { imageToVideo, ingredientsToVideo } from './lib/actions/image-inputs';
import { getTask } from './lib/actions/get-task';

export const veo = createPiece({
  displayName: 'Veo',
  description: 'Create Veo videos from text, frames or reference images through Ace Data Cloud.',
  logoUrl: 'https://cdn.acedata.cloud/8nxyy9.jpg',
  authors: ['Ace Data Cloud'],
  minimumSupportedRelease: '0.92.2',
  auth: veoAuth,
  actions: [generate, imageToVideo, ingredientsToVideo, getTask],
  triggers: [],
});
