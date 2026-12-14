import { describe, expect, it } from 'vitest';
import '@eywaria-tpl-pure/app';
import { eywariaTplPureDef } from '@eywaria-tpl-pure/eywarian';
import { createFakeTaskContext, createTestTask } from '@eywaria/eywarian-core/testing';

/**
 * `task.id` is the one piece of external, server-supplied input `eywariaTplPureDef` ever touches.
 * These tests guard against it being treated as anything other than inert text.
 */
describe('eywariaTplPureDef security', () => {
  const maliciousIds = [
    '<script>alert(1)</script>',
    "'; DROP TABLE tasks; --",
    '../../../etc/passwd',
    '${process.exit(1)}',
  ];

  it.each(maliciousIds)('should echo a malicious task id back as literal text: %s', async (id) => {
    const task = createTestTask({ id });

    const result = await eywariaTplPureDef.taskHandler?.handle(task, createFakeTaskContext());

    expect(result?.data).toBe(`eywaria-tpl-pure received task: ${id}`);
    expect(result?.type).toBe('text');
  });

  it('should never expose internal file paths or stack traces through the API', () => {
    const status = eywariaTplPureDef.api?.core.getStatus();

    expect(JSON.stringify(status)).not.toMatch(/[a-zA-Z]:\\|\/home\/|\/Users\//);
  });
});
