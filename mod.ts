#!/usr/bin/env -S deno run

// https://en.wikipedia.org/wiki/List_of_TCP_and_UDP_port_numbers#Dynamic,_private_or_ephemeral_ports
// > The range 49152–65535 (215 + 214 to 216 − 1), 16384 ports, contains dynamic or private ports that cannot be
// registered with IANA. This range is used for private or customized services, for temporary purposes, and for
// automatic allocation of ephemeral ports.

// scraped from https://en.wikipedia.org/wiki/List_of_TCP_and_UDP_port_numbers using `./scrape.mjs`
const OCCUPIED = /^[\uC008\uC3F0\uC3F1\uC8D5\uC93B\uCA6C\uCC9C\uCC9D\uD045\uE6DC\uEA60-\uEE48\uF0B0\uF27E\uFCE2]$/

function getCandidatePort(): number {
	// get a number in 0..65535
	const n = crypto.getRandomValues(new Uint16Array(1))[0]!
	// constrain to 49152..65535 by setting 2 highest bits
	return 0xc000 | n
}

export function getRandomPort(): number {
	while (true) {
		const port = getCandidatePort()
		if (!OCCUPIED.test(String.fromCharCode(port))) {
			return port
		}
	}
}

if (import.meta.main) {
	console.info(getRandomPort())
}
