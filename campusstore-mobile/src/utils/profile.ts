// Display helpers. user_metadata can be edited by the user, so it is only ever shown, never trusted
// to decide what someone is allowed to do.

export function displayName(fullName: unknown): string {
  return typeof fullName === 'string' && fullName.trim() ? fullName.trim() : 'CampusStore student';
}

export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map((word) => word.charAt(0).toUpperCase()).join('');
}

export function memberSince(createdAt: string | undefined): string {
  const date = new Date(createdAt ?? '');
  if (Number.isNaN(date.getTime())) return 'Not available';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}
