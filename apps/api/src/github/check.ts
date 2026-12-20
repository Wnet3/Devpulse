// Manual check of the real GitHub call: npm run github:check -- <login>
// Prints the snapshot, never the token.
import { GithubError, requestSnapshot } from './request'

const login = process.argv[2]
const token = process.env.GITHUB_TOKEN ?? ''
if (!login) {
  console.error('Usage: npm run github:check -- <github login>')
  process.exit(1)
}
if (!token) {
  console.error('GITHUB_TOKEN is missing from apps/api/.env')
  process.exit(1)
}

requestSnapshot(login, token)
  .then((snapshot) => console.log(JSON.stringify(snapshot, null, 2)))
  .catch((error) => {
    console.error(error instanceof GithubError ? `Failed: ${error.kind}` : 'Failed')
    process.exit(1)
  })
