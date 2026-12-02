import { Property } from '@activepieces/pieces-framework';

export const models = ['veo3', 'veo3-fast', 'veo31-fast', 'veo31'] as const;
export const model = Property.StaticDropdown({
  displayName: 'Model', required: false, defaultValue: 'veo31-fast',
  description: 'Model choice can change price. The ingredients action uses its own model.',
  options: { options: models.map((value) => ({ label: value, value })) },
});

export function checkModel(value: unknown): string {
  const selected = typeof value === 'string' && value ? value : 'veo31-fast';
  if (!models.includes(selected as typeof models[number])) throw new Error('Select a supported Veo model.');
  return selected;
}

export function imageUrls(value: unknown, maximum: number): string[] {
  let items: unknown = value;
  if (typeof value === 'string') {
    const text = value.trim();
    if (text.startsWith('[')) {
      try { items = JSON.parse(text); } catch { throw new Error('Reference images must be a JSON array or one URL per line.'); }
    } else items = text.split(/\r?\n/).map((part) => part.trim()).filter(Boolean);
  }
  if (!Array.isArray(items) || items.length < 1 || items.length > maximum) {
    throw new Error(`Provide 1 to ${maximum} reference image URLs.`);
  }
  return items.map((item) => {
    if (typeof item !== 'string') throw new Error('Each reference image must be an HTTP(S) URL.');
    const text = item.trim();
    try {
      const url = new URL(text);
      if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) throw new Error();
    } catch { throw new Error('Each reference image must be an HTTP(S) URL without embedded credentials.'); }
    return text;
  });
}

export function optionalResolution(value: unknown, allow4k: boolean): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string' || !['1080p', 'gif', ...(allow4k ? ['4k'] : [])].includes(value)) {
    throw new Error(allow4k ? 'Choose a supported resolution.' : '4K is only supported for text-to-video with veo31.');
  }
  return value;
}
