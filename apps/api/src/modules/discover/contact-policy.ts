// How many different people a member can contact in one day (UTC). Contacting the same person again costs nothing.
export const dailyContactLimit = 20

// The day changes at midnight UTC
export function nextReset(now: Date = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1))
}

// A GitHub login: letters, digits and single hyphens, 39 characters at most
export const githubLogin = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/

// Built from the login stored in our database, never from what the browser sends
export const profileUrl = (login: string) => `https://github.com/${login}`
