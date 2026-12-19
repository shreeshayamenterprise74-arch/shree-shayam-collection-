export function adminLoginEmail(loginId: string) {
  const value = loginId.trim();
  if (value.includes("@")) return value.toLowerCase();
  return `${value.toLowerCase()}@admin.shreeshayam.local`;
}
