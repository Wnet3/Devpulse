export function countLanguages(repos: { language: string | null }[]) {
  const counts: Record<string, number> = {}
  for (const { language } of repos) {
    if (language) counts[language] = (counts[language] ?? 0) + 1
  }
  return Object.entries(counts)
    .map(([language, total]) => ({ language, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 6)
}
