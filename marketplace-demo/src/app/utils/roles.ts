export function normalizeRoles(value: unknown): string[] {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.map(v => String(v).trim().toLowerCase()).filter(Boolean);
  }

  if (typeof value === "string") {
    // handle "role1,role2" or "role1 role2"
    return value
      .split(/[,\s]+/)
      .map(v => v.trim().toLowerCase())
      .filter(Boolean);
  }

  // unexpected type
  return [String(value).trim().toLowerCase()].filter(Boolean);
}
