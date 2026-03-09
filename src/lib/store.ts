import { Story, Severity, Category } from './types';
import { SEVERITY_ORDER } from './constants';

const MAX_STORIES = 200;

class StoryStore {
  private stories: Story[] = [];

  add(story: Story): void {
    this.stories.unshift(story);
    if (this.stories.length > MAX_STORIES) {
      this.stories = this.stories.slice(0, MAX_STORIES);
    }
  }

  getAll(): Story[] {
    return [...this.stories].sort((a, b) => {
      const sevDiff = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
      if (sevDiff !== 0) return sevDiff;
      return new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime();
    });
  }

  getFiltered(severity?: Severity, category?: Category): Story[] {
    let result = this.getAll();
    if (severity) result = result.filter(s => s.severity === severity);
    if (category) result = result.filter(s => s.category === category);
    return result;
  }

  getById(id: string): Story | undefined {
    return this.stories.find(s => s.id === id);
  }

  clear(): void {
    this.stories = [];
  }

  get count(): number {
    return this.stories.length;
  }
}

// Singleton - persists across requests in the same Node process
export const storyStore = new StoryStore();
