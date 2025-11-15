import { assert, assertEquals } from '@std/assert'
import { stub } from '@std/testing/mock'
import { getRandomPort } from './mod.ts'

const disalloweds = [60000, 60001, 60999, 61000, 52380]

let i = 0
const cases = [
	[...disalloweds, 49152],
	[...disalloweds, 49153],
	[...disalloweds, 65534],
	[...disalloweds, 65535],

	// or-ed to 0xc000
	[...disalloweds, 0],
	// or-ed to 0xc001
	[...disalloweds, 1],
]

const attempts = cases.flat()

Deno.test(getRandomPort.name, () => {
	using _ = stub(crypto, 'getRandomValues', (a) => {
		assert(a instanceof Uint16Array)
		a[0] = attempts[i++]
		return a
	})

	for (const c of cases) {
		assertEquals(
			getRandomPort(),
			c.at(-1)! | 0xc000,
		)
	}
})
