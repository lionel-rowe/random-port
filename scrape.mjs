// @ts-check
/// <reference lib="dom" />
/// <reference lib="dom.iterable" />

// scrape from
// https://en.wikipedia.org/wiki/List_of_TCP_and_UDP_port_numbers

const $tables = [...document.querySelectorAll('table.wikitable.sortable')]
	.filter(($x) => $x.textContent.trim().startsWith('Dynamic'))

const RANGE = [0xc000, 0xffff]

const scraped = $tables.map(($x) =>
	[
		...$x.querySelectorAll('tbody tr'),
	]
		.map(($x) => {
			// skip first row as that's the whole range
			const $td = $x.querySelector('td')?.cloneNode(true)
			if (!($td instanceof HTMLElement)) return null

			for (const $a of $td.querySelectorAll('a')) $a.remove()
			const [start, end] = $td.textContent.trim().split(/[\-–]/).map((x) => parseInt(x))
			if (Number.isNaN(start) || Number.isNaN(end)) return null
			if (end == null) return start
			/** @type [start: number, end: number] */
			const tuple = [start, end]
			return tuple
		})
).flat()
	.filter((x) => x != null)
	.filter((x) => {
		if (Array.isArray(x)) {
			return x[0] !== RANGE[0] || x[1] !== RANGE[1]
		}
		return true
	})

// @ts-expect-error eval
if (!globalThis.regenerate) {
	globalThis.eval(await (await fetch('https://cdn.jsdelivr.net/npm/regenerate')).text())
}

/**
 * @type {{
 * 	add(item: number): void
 * 	addRange(start: number, end: number): void
 * 	toString(): string
 * }}
 */
// @ts-expect-error eval
const re = globalThis.regenerate()

for (const item of scraped) {
	if (Array.isArray(item)) {
		re.addRange(...item)
	} else {
		re.add(item)
	}
}

const reString = `/^${re}$/`

// @ts-expect-error `copy` is defined in Chrome browser console
copy(reString)
