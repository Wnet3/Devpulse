import { expect, test } from 'vitest'
import { describeAgent } from './agent'

const chromeAndroid = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
const safariIphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1'
const firefoxWindows = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0'
const edgeWindows = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0'
const safariMac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15'
const chromeAndroidTablet = 'Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'

test('a phone with Chrome', () => {
  expect(describeAgent(chromeAndroid)).toEqual({ device: 'mobile', os: 'Android 14', browser: 'Chrome 131' })
})

test('an iPhone with Safari', () => {
  expect(describeAgent(safariIphone)).toEqual({ device: 'mobile', os: 'iOS 17', browser: 'Safari 17' })
})

test('desktop browsers, told apart from the Chrome they are built on', () => {
  expect(describeAgent(firefoxWindows)).toEqual({ device: 'desktop', os: 'Windows', browser: 'Firefox 133' })
  expect(describeAgent(edgeWindows)).toEqual({ device: 'desktop', os: 'Windows', browser: 'Edge 131' })
  expect(describeAgent(safariMac)).toEqual({ device: 'desktop', os: 'macOS', browser: 'Safari 17' })
})

test('tablets: Android without "Mobile", and an iPad that looks like a Mac', () => {
  expect(describeAgent(chromeAndroidTablet).device).toEqual('tablet')
  expect(describeAgent(safariMac, 5)).toEqual({ device: 'tablet', os: 'iPadOS', browser: 'Safari 17' })
  expect(describeAgent(safariMac, 0).device).toEqual('desktop')
})

test('an unknown description gives "Other", not an error, and keeps nothing of the text', () => {
  expect(describeAgent('')).toEqual({ device: 'desktop', os: 'Other', browser: 'Other' })
  expect(JSON.stringify(describeAgent(chromeAndroid)).includes('Pixel')).toEqual(false)
})
