export function truncateText(text: string | undefined | null, charLimit: number = 90): string {
  if (!text) return '';

  if (text.length > charLimit) {
    return text.slice(0, charLimit) + '...';
  }

  return text;
}
