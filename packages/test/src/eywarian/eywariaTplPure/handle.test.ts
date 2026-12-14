import { describe, expect, it } from 'vitest';
import { eywariaTplPureDef } from '@eywaria-tpl-pure/eywarian';
import { createFakeTaskContext, createTestTask } from '@eywaria/eywarian-core/testing';

describe('eywariaTplPureDef.taskHandler.handle', () => {
  it('should acknowledge a task by echoing its id back as text', async () => {
    const task = createTestTask({ id: 'task-42' });

    const result = await eywariaTplPureDef.taskHandler?.handle(task, createFakeTaskContext());

    expect(result).toEqual({
      type: 'text',
      data: 'eywaria-tpl-pure received task: task-42',
    });
  });
});
