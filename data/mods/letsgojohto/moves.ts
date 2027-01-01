export const Moves: import('../../../sim/dex-moves').ModdedMoveDataTable = {
  // New Stuff
  razorwind: {
		inherit: true,
		isNonstandard: null,
		basePower: 120,
	},
	spikyspark: {
		accuracy: 100,
		basePower: 70,
		category: "Special",
		shortDesc: "Sets a layer of Spikes on the opposing side.",
		name: "Spiky Spark",
		pp: 15,
		priority: 0,
		flags: {contact: 1, protect: 1, mirror: 1, metronome: 1},
		onPrepareHit(target, source, move) {
			this.attrLastMove('[still]');
			this.add('-anim', source, "Splash", source);
			this.add('-anim', source, "Spark", target);
		},
		onAfterHit(target, source, move) {
			if (!move.hasSheerForce && source.hp) {
				for (const side of source.side.foeSidesWithConditions()) {
					side.addSideCondition('spikes');
				}
			}
		},
		onAfterSubDamage(damage, target, source, move) {
			if (!move.hasSheerForce && source.hp) {
				for (const side of source.side.foeSidesWithConditions()) {
					side.addSideCondition('spikes');
				}
			}
		},
		secondary: {}, // Sheer Force-boosted
		target: "normal",
		type: "Electric",
	},
	hopefulhelping: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		shortDesc: "Heals 25%, then next turn 25% of user's HP is restored.",
		name: "Hopeful Helping",
		pp: 10,
		priority: 0,
		flags: {snatch: 1, heal: 1, metronome: 1},
		heal: [1, 4],
		slotCondition: 'hopefulhelping',
		onPrepareHit(target, source, move) {
			this.attrLastMove('[still]');
			this.add('-anim', source, "Soft-Boiled", target);
		},
		condition: {
			duration: 2,
			onStart(pokemon, source) {
				this.effectState.hp = source.maxhp / 4;
			},
			onResidualOrder: 4,
			onEnd(target) {
				if (target && !target.fainted) {
					const damage = this.heal(this.effectState.hp, target, target);
					if (damage) {
						this.add('-heal', target, target.getHealth, '[from] move: Hopeful Helping', '[wisher] ' + this.effectState.source.name);
					}
				}
			},
		},
		secondary: null,
		target: "self",
		type: "Fairy",
		zMove: {boost: {spd: 1}},
		contestType: "Cute",
	},

  // Champions and LGPE stuff
	bonerush: {
		inherit: true,
		basePower: 30,
	},
	curse: {
		inherit: true,
		volatileStatus: undefined, // no inherit
		onModifyMove(move, source, target) {
			this.debug('Curse onModifyMove triggered', source, target);
			if (!source.hasType('Ghost')) {
				move.target = 'self';
			} else if (!target || (source !== target && source.isAlly(target))) {
				move.target = 'randomNormal';
			}
		},
		onTryHit(target, source, move) {
			this.debug('Curse onTryHit triggered', target, source);
			if (source.hasType('Ghost') && target.volatiles['curse']) {
				return false;
			}
		},
		onHit(target, source) {
			this.debug('Curse onHit triggered', source, target);
			if (!source.hasType('Ghost')) {
				return !!this.boost({ spe: -1, atk: 1, def: 1 }, source, source);
			}
			this.directDamage(source.maxhp / 2, source, source);
			if (source.isAlly(target)) {
				const random = this.getRandomTarget(source, 'Curse');
				if (!random) return false;
				target = random;
			}
			delete target.volatiles['curse'];
			target.addVolatile('curse');
		},
	},
	direclaw: {
		inherit: true,
		shortDesc: "Has a 30% chance to cause the target to either fall asleep, become poisoned, or become paralyzed.",
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		secondary: {
			chance: 30,
			onHit(target, source) {
				const status = this.sample(['psn', 'par', 'slp']);
				target.trySetStatus(status, source);
			},
		},
	},
	disable: {
		inherit: true,
		condition: {
			inherit: true,
			onBeforeMove(attacker, defender, move) {
				if (!(move.isZ && move.isZOrMaxPowered) && move.id === this.effectState.move && !move.flags['cantusetwice']) {
					this.add('cant', attacker, 'Disable', move);
					return false;
				}
			},
		},
	},
	dragonhammer: {
		inherit: true,
		basePower: 100,
	},
	encore: {
		inherit: true,
		condition: {
			inherit: true,
			onStart(target) {
				let move: Move | ActiveMove | null = target.lastMove;
				if (!move || target.volatiles['dynamax']) return false;

				// Encore only works on Max Moves if the base move is not itself a Max Move
				if (move.isMax && move.baseMove) move = this.dex.moves.get(move.baseMove);
				const moveSlot = target.getMoveData(move.id);
				if (move.isZ || move.isMax || move.flags['failencore'] || !moveSlot || moveSlot.pp <= 0) {
					// it failed
					return false;
				}
				this.effectState.move = move.id;
				this.add('-start', target, 'Encore');
				const action = this.queue.willMove(target);
				if (!action) {
					this.effectState.duration!++;
				} else if (action.moveid !== move.id && !target.hasItem('mentalherb')) {
					this.queue.changeAction(target, {
						choice: 'move',
						// target: undefined,
						// targetLoc: undefined,
						moveid: move.id,
					});
				}
			},
			onOverrideAction: undefined, // no inherit
		},
	},
	fakeout: {
		inherit: true,
		onDisableMove(pokemon) {
			if (pokemon.activeMoveActions) {
				pokemon.disableMove('fakeout');
			}
		},
	},
	hyperdrill: {
		inherit: true,
		basePower: 120,
	},
	infernalparade: {
		inherit: true,
		basePower: 65,
	},
	ironhead: {
		inherit: true,
		shortDesc: "Has a 20% chance to make the target flinch.",
		secondary: {
			chance: 20,
			volatileStatus: 'flinch',
		},
	},
	metalclaw: {
		inherit: true,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, slicing: 1 },
	},
	meteorassault: {
		inherit: true,
		isNonstandard: null,
		basePower: 170,
	},
	milkdrink: {
		inherit: true,
		target: "adjacentAllyOrSelf",
	},
	moonblast: {
		inherit: true,
		shortDesc: "Has a 10% chance to lower the target's Special Attack by 1 stage.",
		secondary: {
			chance: 10,
			boosts: {
				spa: -1,
			},
		},
	},
	nightslash: {
		inherit: true,
		pp: 20,
	},
	protect: {
		inherit: true,
		pp: 5,
	},
	psyshieldbash: {
		inherit: true,
		basePower: 90,
	},
	ragefist: {
		inherit: true,
		desc: "Power is equal to 50+(X × 50), where X is the total number of times the user has been hit by a damaging attack during the battle, even if the user did not lose HP from the attack. X cannot be greater than 6 and resets to 0 when the user leaves the field. Each hit of a multi-hit attack is counted, but confusion damage is not counted.",
		shortDesc: "+50 BP/hit on user. Max 6 hits. Resets on switch-out.",
	},
	rockslide: {
		inherit: true,
		shortDesc: "Has a 20% chance to make the target(s) flinch.",
		accuracy: 95,
		secondary: {
			chance: 20,
			volatileStatus: 'flinch',
		},
	},
	sandstorm: {
		inherit: true,
		pp: 5,
	},
	shadowclaw: {
		inherit: true,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, slicing: 1 },
	},
	slash: {
		inherit: true,
		basePower: 80,
	},
	snowscape: {
		inherit: true,
		pp: 5,
	},
	steelwing: {
		inherit: true,
		accuracy: 100,
	},
	toxicthread: {
		inherit: true,
		shortDesc: "Lowers the target's Speed by 1 stage and poisons it.",
		boosts: {
			spe: -2,
		},
	},
	absorb: {
		inherit: true,
		basePower: 40,
		pp: 15,
	},
	baddybad: {
		inherit: true,
		isNonstandard: null,
		accuracy: 100,
		basePower: 90,
	},
	bouncybubble: {
		inherit: true,
		isNonstandard: null,
  	basePower: 90,
		pp: 15,
	},
	buzzybuzz: {
		inherit: true,
		isNonstandard: null,
    basePower: 90,
		pp: 15,
	},
	doubleironbash: {
		inherit: true,
		isNonstandard: null,
	},
	floatyfall: {
		inherit: true,
		isNonstandard: null,
	},
	freezyfrost: {
		inherit: true,
		isNonstandard: null,
		accuracy: 100,
		basePower: 90,
		pp: 15,
	},
	glitzyglow: {
		inherit: true,
		isNonstandard: null,
		accuracy: 100,
		basePower: 90,
	},
	megadrain: {
		inherit: true,
		basePower: 60,
		pp: 10,
	},
	metronome: {
		inherit: true,
		desc: "A random move that was introduced in Gen 2 is selected for use, other than Counter, Mimic, Mirror Move, Struggle, or Transform.",
		shortDesc: "Picks a random move from Gen 1 or 2.",
		onHit(target, source, effect) {
			const moves = this.dex.moves.all().filter(move => move.gen === 2 && move.flags['metronome']);
			let randomMove = '';
			if (moves.length) {
				moves.sort((a, b) => a.num - b.num);
				randomMove = this.sample(moves).id;
			}
			if (!randomMove) return false;
			this.actions.useMove(randomMove, target);
		},
	},
	sappyseed: {
		inherit: true,
		isNonstandard: null,
		accuracy: 100,
		basePower: 90,
		pp: 15,
	},
	sizzlyslide: {
		inherit: true,
		isNonstandard: null,
		accuracy: 100,
		basePower: 90,
		pp: 15,
	},
	sparklyswirl: {
		inherit: true,
		isNonstandard: null,
		accuracy: 100,
		basePower: 90,
		pp: 15,
	},
	splishysplash: {
		inherit: true,
		isNonstandard: null,
	},
	skyattack: {
		inherit: true,
		basePower: 200,
	},
	zippyzap: {
		inherit: true,
		isNonstandard: null,
		basePower: 50,
		pp: 15,
		willCrit: true,
		secondary: null,
	},
};
