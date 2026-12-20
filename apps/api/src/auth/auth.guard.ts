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

// For public routes that answer better to someone signed in. No token: the request goes through as a visitor.
// A token that is present must be valid, so a broken or expired session is told apart from a visitor.
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  private readonly strict: AuthGuard

  constructor(@Inject(TOKEN_VERIFIER) verify: TokenVerifier) {
    this.strict = new AuthGuard(verify)
  }

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthedRequest>()
    if (!request.headers.authorization) return true
    return this.strict.canActivate(context)
  }
}

// The signed-in user, inside a route protected by AuthGuard (undefined for a visitor on an OptionalAuthGuard route)
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => context.switchToHttp().getRequest<AuthedRequest>().user,
)
