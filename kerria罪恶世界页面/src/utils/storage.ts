export function readStored<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(`sin-archive:${key}`);
    return value === null ? fallback : JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}
export function writeStored(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(`sin-archive:${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
