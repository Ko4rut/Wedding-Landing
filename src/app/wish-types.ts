export type Wish = { id: string; name: string; message: string; createdAt: string };

export const NAME_LIMIT = 80;
export const MESSAGE_LIMIT = 500;

export function parseWishInput(value: unknown): { name: string; message: string } | null {
  if (!value || typeof value !== 'object') return null;
  const { name, message } = value as Record<string, unknown>;
  if (typeof name !== 'string' || typeof message !== 'string') return null;
  const cleanName = name.trim();
  const cleanMessage = message.trim();
  if (!cleanName || cleanName.length > NAME_LIMIT || !cleanMessage || cleanMessage.length > MESSAGE_LIMIT) return null;
  return { name: cleanName, message: cleanMessage };
}
