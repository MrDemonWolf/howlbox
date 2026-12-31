import type { Page, WebSocketRoute } from "@playwright/test";
export function providerBody(url: URL): unknown {
	if (url.hostname === "7tv.io") {
		return url.pathname.includes("/users/")
			? { emote_set: { emotes: [] } }
			: { emotes: [] };
	}
	if (url.hostname === "api.betterttv.net") {
		return url.pathname.includes("/users/")
			? { channelEmotes: [], sharedEmotes: [] }
			: [];
	}
	if (url.hostname === "api.frankerfacez.com") {
		return url.pathname.includes("/room/")
			? { room: { twitch_id: 1, set: 0 }, sets: {} }
			: { default_sets: [], sets: {} };
	}
	if (url.hostname === "api.ivr.fi") {
		return url.pathname.endsWith("/user") ? [{ id: "1" }] : [];
	}
	return undefined;
}

export async function mockChat(
	page: Page,
	joined: (socket: WebSocketRoute) => void,
) {
	await page.routeWebSocket("wss://**/*", (socket: WebSocketRoute) => {
		const url = new URL(socket.url());
		if (url.hostname !== "irc-ws.chat.twitch.tv") {
			socket.close({ code: 1000, reason: "benchmark only mocks Twitch IRC" });
			return;
		}

		let nick = "justinfan000000";
		socket.onMessage((data) => {
			for (const line of String(data).split(/\r?\n/)) {
				if (/\bNICK\s+\S+/i.test(line)) {
					nick = line.match(/\bNICK\s+(\S+)/i)?.[1] ?? nick;
				}
				if (/^CAP\s+(?:\S+\s+)?LS(?:\s|$)/i.test(line)) {
					socket.send(
						":tmi.twitch.tv CAP * LS :twitch.tv/tags twitch.tv/commands\r\n",
					);
				} else if (/^CAP\s+(?:\S+\s+)?REQ\b/i.test(line)) {
					const capabilities =
						line.split(/\bREQ\s+:/i)[1] ?? "twitch.tv/tags twitch.tv/commands";
					socket.send(`:tmi.twitch.tv CAP * ACK :${capabilities.trim()}\r\n`);
				} else if (/^USER\s+/i.test(line)) {
					socket.send(
						`:tmi.twitch.tv 001 ${nick} :Welcome, benchmark client\r\n` +
							`:tmi.twitch.tv 376 ${nick} :End of /MOTD command\r\n`,
					);
				} else if (/^JOIN\s+#?\S+/i.test(line)) {
					const channel = line.match(/^JOIN\s+#?(\S+)/i)?.[1] ?? "bench";
					socket.send(
						`:${nick}!${nick}@benchmark.tmi.twitch.tv JOIN #${channel}\r\n` +
							`@room-id=1;slow=0;subs-only=0 :tmi.twitch.tv ROOMSTATE #${channel}\r\n`,
					);
					joined(socket);
				}
			}
		});
	});
}
