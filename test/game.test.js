import assert from "node:assert/strict";
import test from "node:test";
import { Battle } from "../server/game/logic/battle/battle.mjs";
import { BattleParty } from "../server/game/logic/battle/battle-party.mjs";
import { BattleActionError, BattleSystem } from "../server/game/logic/battle/battle-system.mjs";
import { GameBattleObserver } from "../server/game/logic/battle/game-battle-observer.mjs";
import { MonsterOrc, MonsterSlime } from "../server/game/logic/entities/monster.mjs";
import { PlayerNormal } from "../server/game/logic/entities/player.mjs";
import { MonsterArenaExporter } from "../server/game/logic/helpers/exporter.mjs";

function createGame({
  monster = new MonsterSlime(),
  createMonster = () => new MonsterSlime(),
  onRecord = () => {}
} = {}) {
  const player = new PlayerNormal("Test player");
  const battle = new Battle(
    new BattleParty([player]),
    new BattleParty([monster])
  );
  const observer = new GameBattleObserver(battle, { createMonster, onRecord });
  battle.registerObserver(observer);

  return {
    player,
    battle,
    observer,
    system: new BattleSystem(battle)
  };
}

test("starts with the expected player and monster state", () => {
  const { player, battle, observer } = createGame();
  const state = MonsterArenaExporter.battle2json(battle);

  assert.equal(observer.status, "playing");
  assert.equal(battle.turn, 0);
  assert.deepEqual(state.players[0].stats, {
    hp: 100,
    mp: 60,
    mhp: 100,
    mmp: 60
  });
  assert.equal(state.players[0].name, player.name);
  assert.equal(state.monsters[0].stats.hp, state.monsters[0].stats.mhp);
});

test("an attack damages the monster, triggers a counterattack, and advances the turn", () => {
  const { player, battle, system } = createGame();

  system.executeTurn("attack");

  const currentMonster = battle.monsters.members[0];
  assert.equal(battle.turn, 1);
  assert.ok(currentMonster.stats.hp.value >= 12 && currentMonster.stats.hp.value <= 20);
  assert.ok(player.stats.hp.value >= 91 && player.stats.hp.value <= 95);
});

test("magic consumes 15 mana and damages the monster", () => {
  const { player, battle, system } = createGame({ monster: new MonsterOrc() });

  system.executeTurn("magic");

  assert.equal(player.stats.mp.value, 45);
  assert.ok(battle.monsters.members[0].stats.hp.value >= 35);
  assert.ok(battle.monsters.members[0].stats.hp.value <= 45);
  assert.equal(battle.turn, 1);
});

test("healing restores health, consumes 20 mana, and the monster still counterattacks", () => {
  const { player, system } = createGame();
  player.damage(40);

  system.executeTurn("heal");

  assert.ok(player.stats.hp.value >= 76 && player.stats.hp.value <= 90);
  assert.equal(player.stats.mp.value, 40);
});

test("healing at full health throws an action error without changing the battle", () => {
  const { player, battle, system } = createGame();

  assert.throws(
    () => system.executeTurn("heal"),
    error => error instanceof BattleActionError && error.message === "You already have full health."
  );
  assert.equal(battle.turn, 0);
  assert.equal(player.stats.hp.value, 100);
  assert.equal(player.stats.mp.value, 60);
  assert.equal(battle.monsters.members[0].stats.hp.value, 30);
});

test("magic with insufficient mana does not change the battle", () => {
  const { player, battle, system } = createGame();
  player.stats.mp = 10;

  assert.throws(() => system.executeTurn("magic"), BattleActionError);
  assert.equal(battle.turn, 0);
  assert.equal(player.stats.hp.value, 100);
  assert.equal(player.stats.mp.value, 10);
  assert.equal(battle.monsters.members[0].stats.hp.value, 30);
});

test("defeating a monster increments kills, updates the record, and spawns another monster", () => {
  let record;
  const { player, battle, system } = createGame({
    createMonster: () => new MonsterOrc(),
    onRecord: recordPlayer => {
      record = { name: recordPlayer.name, kills: recordPlayer.kills };
    }
  });
  battle.monsters.members[0].stats.hp = 1;

  system.executeTurn("attack");

  assert.equal(player.kills, 1);
  assert.deepEqual(record, { name: player.name, kills: 1 });
  assert.ok(battle.monsters.members[0] instanceof MonsterOrc);
});

test("player defeat ends the game and prevents further actions", () => {
  const { player, observer, system, battle } = createGame();
  player.stats.hp = 1;

  system.executeTurn("attack");

  assert.equal(observer.status, "lost");
  assert.equal(battle.turn, 1);
  assert.throws(() => system.executeTurn("attack"), BattleActionError);
});
