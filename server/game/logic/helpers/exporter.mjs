export class MonsterArenaExporter
{
  static stats2json(stats)
  {
    return {
      hp: stats.hp.value,
      mp: stats.mp.value,
      mhp: stats.mhp.value,
      mmp: stats.mmp.value,
    };
  }

  static player2json(player)
  {
    return {
      name: player.name,
      kills: player.kills,
      stats: MonsterArenaExporter.stats2json(player.stats),
    };
  }

  static monster2json(monster)
  {
    return {
      name: monster.name,
      stats: MonsterArenaExporter.stats2json(monster.stats),
    };
  }

  static battle2json(battle)
  {
    return {
      turn: battle.turn,
      players: battle.players.members.map(p => MonsterArenaExporter.player2json(p)),
      monsters: battle.monsters.members.map(m => MonsterArenaExporter.monster2json(m)),
    };
  }
}
