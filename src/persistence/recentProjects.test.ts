import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { clearRecentProjects, listRecentProjects, rememberProjectFile, removeRecentProject } from './recentProjects';
import type { ProjectFileHandle } from './fileAccess';

function makeHandle(name: string): ProjectFileHandle {
  return {
    name,
    getFile: async () => new File([''], name),
    createWritable: async () => ({ write: async () => undefined, close: async () => undefined }),
  };
}

beforeEach(async () => {
  await clearRecentProjects();
});

describe('Zuletzt geöffnete Projekte', () => {
  it('merkt sich höchstens die fünf zuletzt geöffneten Projektdateien', async () => {
    for (let index = 1; index <= 6; index += 1) {
      await rememberProjectFile(makeHandle(`Projekt-${index}.gu-projekt`), `p-${index}`, `Projekt ${index}`);
      await new Promise((resolve) => setTimeout(resolve, 2));
    }

    const recent = await listRecentProjects();
    expect(recent).toHaveLength(5);
    expect(recent[0]?.projectId).toBe('p-6');
    expect(recent.some((entry) => entry.projectId === 'p-1')).toBe(false);
  });

  it('speichert einen Dateiverweis und zeigt Name sowie Projekt an', async () => {
    await rememberProjectFile(makeHandle('Hausumbau.gu-projekt'), 'p-1', 'Hausumbau');

    const [entry] = await listRecentProjects();
    expect(entry?.fileName).toBe('Hausumbau.gu-projekt');
    expect(entry?.projectName).toBe('Hausumbau');
    expect(entry?.handle.name).toBe('Hausumbau.gu-projekt');
  });

  it('entfernt einen Eintrag aus der Liste', async () => {
    const [entry] = await rememberProjectFile(makeHandle('Entfernen.gu-projekt'), 'p-1', 'Entfernen');
    if (!entry) throw new Error('Erwarteter Merkliste-Eintrag fehlt.');
    await removeRecentProject(entry.id);
    expect(await listRecentProjects()).toEqual([]);
  });
});
