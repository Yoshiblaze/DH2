import { FormatData } from '../../../sim/dex-formats';

export const Formats: FormatData[] = [
	{
		name: "[Gen 9] Let's Johto OU",
		mod: 'letsgojohto',
		searchShow: false,
		ruleset: ['Standard NatDex', 'Data Mod', 'Mega Data Mod', 'Species Clause', 'Sleep Moves Clause', 'Evasion Clause', 'OHKO Clause', 'Adjust Level = 50'],
		banlist: [
			'Arena Trap', 'Shadow Tag', 'Moody', 'King\'s Rock', 'Quick Claw', 'Razor Fang',
			'Shed Tail', 'Baton Pass', 'Alakazite', 'Gengarite'
		],
		teambuilderFormat: 'National Dex',
		onValidateTeam(team, format) {
			let speciesTable = {};
			let allowedTiers = ['OU LGJ', 'NFE LGJ', 'LC LGJ'];
			for (const set of team) {
				let template = this.dex.species.get(set.species);
				if (!allowedTiers.includes(template.tier)) {
					return [set.species + ' is not in the Let\'s Go Johto Pokedex.'];
				}
			}
		},
	},
];
