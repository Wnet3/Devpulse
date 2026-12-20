import { UnauthorizedException } from '@nestjs/common'
import type { ExecutionContext } from '@nestjs/common'
import { expect, test } from 'vitest'
import { AuthGuard, OptionalAuthGuard } from './auth.guard'
import type { AuthedRequest } from './auth.guard'

const context = (authorization?: string) => {
  const request = { headers: { authorization } } as AuthedRequest
  return { request, context: { switchToHttp: () => ({ getRequest: () => request }) } as unknown as ExecutionContext }
}
const guard = new AuthGuard(async (token) => {
  if (token !== 'good') throw new Error('bad token')
  return { id: 'user-1' }
})

test('lets a valid token through and attaches the user', async () => {
  const { request, context: ctx } = context('Bearer good')
  expect(await guard.canActivate(ctx)).toEqual(true)
  expect(request.user).toEqual({ id: 'user-1' })
})

test('refuses a missing header, another scheme, and an empty token', async () => {
  for (const header of [undefined, 'Basic abc', 'Bearer', 'Bearer ']) {
    await expect(guard.canActivate(context(header).context)).rejects.toBeInstanceOf(UnauthorizedException)
  }
})

test('refuses an invalid token', async () => {
  await expect(guard.canActivate(context('Bearer forged').context)).rejects.toBeInstanceOf(UnauthorizedException)
})

const optional = new OptionalAuthGuard(async (token) => {
  if (token !== 'good') throw new Error('bad token')
  return { id: 'user-1' }
})

test('optional: a visitor without a token goes through, without a user', async () => {
  const { request, context: ctx } = context(undefined)
  expect(await optional.canActivate(ctx)).toEqual(true)
  expect(request.user).toEqual(undefined)
})

test('optional: a valid token attaches the user', async () => {
  const { request, context: ctx } = context('Bearer good')
  expect(await optional.canActivate(ctx)).toEqual(true)
  expect(request.user).toEqual({ id: 'user-1' })
})

test('optional: a token that is present but wrong is refused, not treated as a visitor', async () => {
  await expect(Promise.resolve(optional.canActivate(context('Bearer forged').context))).rejects.toBeInstanceOf(UnauthorizedException)
  await expect(Promise.resolve(optional.canActivate(context('Basic abc').context))).rejects.toBeInstanceOf(UnauthorizedException)
})
