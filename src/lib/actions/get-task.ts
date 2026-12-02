import { createAction, Property } from '@activepieces/pieces-framework';

import { veoAuth } from '../auth';
import { veoClient } from '../common/client';

export const getTask = createAction({
  name: 'get_task',
  displayName: 'Get Veo task',
  description: 'Retrieve one existing task ID. Pending previews are not final video.',
  auth: veoAuth,
  props: {
    taskId: Property.ShortText({
      displayName: 'Task ID',
      description: 'Map the task_id output from any Veo creation action. Query this same ID until it succeeds or fails.',
      required: true,
    }),
  },
  async run(context) {
    const taskId = context.propsValue.taskId.trim();
    if (!taskId) {
      throw new Error('A task ID is required.');
    }
    const response = await veoClient.post({
      token: context.auth.secret_text,
      path: '/veo/tasks',
      body: { action: 'retrieve', id: taskId },
    });
    return veoClient.normalizeTask({ body: response, taskId });
  },
});
