import { Inject, Injectable, UnauthorizedException, createParamDecorator } from '@nestjs/common'
import type { CanActivate, ExecutionContext } from '@nestjs/common'
import type { Request } from 'express'
import { TOKEN_VERIFIER } from './tokens'
import type { AuthUser, TokenVerifier } from './verifier'

export type AuthedRequest = Request & { user?: AuthUser }

// Lets a request through only with a valid "Authorization: Bearer <token>" header
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(TOKEN_VERIFIER) private readonly verify: TokenVerifier) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthedRequest>()
    const [scheme, token] = (request.headers.authorization ?? '').split(' ')
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedException()
    try {
      request.user = await this.verify(token)
    } catch {
      throw new UnauthorizedException() // the reason is never shown to the caller
    }
    return true
  }
}

// The signed-in user, inside a route protected by AuthGuard
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => context.switchToHttp().getRequest<AuthedRequest>().user,
)
