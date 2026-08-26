interface TriviaSongObject {
	title: string;
	url: string;
	singers: string[];
}

export function getRandom(arr: TriviaSongObject[], n: number): TriviaSongObject[] {
	const result = new Array<TriviaSongObject>(n);
	const len = arr.length;
	const taken = new Array<boolean>(len);
	if (n > len)
		throw new RangeError('getRandom: more elements taken than available!');
	let remaining = len;
	for (let i = n - 1; i >= 0; i--) {
		const x = Math.floor(Math.random() * remaining);
		result[i] = taken[x] ? arr[taken[x] ? remaining - 1 : x] : arr[x];
		taken[x] = true;
		remaining--;
	}
	return result;
}

export function normalizeValue(value: string): string {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^0-9a-zA-Z\s]/g, '')
		.trim()
		.replace(/\s+/g, ' ')
		.toLowerCase();
}

export function capitalizeWords(str: string): string {
	return str.replace(/\w\S*/g, txt =>
		txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase()
	);
}

export function getLeaderBoard(arr: [string, number][]): string {
	if (!arr || !arr[0]) return '';
	let leaderBoard = `**👑 <@${arr[0][0]}>:** ${arr[0][1]} points`;
	if (arr.length > 1) {
		for (let i = 1; i < arr.length; i++) {
			leaderBoard += `\n**${i + 1}.** <@${arr[i][0]}>: ${arr[i][1]} points`;
		}
	}
	return leaderBoard;
}
