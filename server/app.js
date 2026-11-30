import path from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import express from "express";
import { Battle } from "./game/logic/battle/battle.mjs";
import { BattleParty } from "./game/logic/battle/battle-party.mjs";
import { BattleSystem, BattleActionError } from "./game/logic/battle/battle-system.mjs";
import { GameBattleObserver } from "./game/logic/battle/game-battle-observer.mjs";
import { PlayerNormal } from "./game/logic/entities/player.mjs";
import { MONSTERS } from "./game/logic/entities/monster.mjs";
import { MonsterArenaExporter } from "./game/logic/helpers/exporter.mjs";



function createGame(name)
{
  const player = new PlayerNormal(name);
  const battle = new Battle(
    new BattleParty([player]),
    new BattleParty([createMonster()])
  );
  const observer = new GameBattleObserver(battle, {
    createMonster,
    onRecord(recordPlayer) {
      if (recordPlayer.kills > record.kills) {
        record = createRecord(recordPlayer.name, recordPlayer.kills);
      }
    }
  });

  battle.registerObserver(observer);

  const gameId = ID++;
  const game = { battle, observer, system: new BattleSystem(battle), id: gameId };
  games.set(gameId, game);

  return game;
}

function getGameState(game)
{
  return {
    battle: MonsterArenaExporter.battle2json(game.battle),
    status: game.observer.status,
    message: game.observer.message
  };
}

function createMonster()
{
  const index = Math.round(Math.random() * (MONSTERS.length - 1));
  const Monster = MONSTERS[Math.max(index, 0)];
  return new Monster();
}

function findGame(req, res)
{
  const gameId = Number(req.cookies.gameId);
  const game = Number.isInteger(gameId) ? games.get(gameId) : null;

  if (!game) {
    res.status(404).json({ error: "No active game was found." });
    return null;
  }

  return game;
}

function createRecord(name = "", kills = 0)
{
  return { name, kills };
}

function handleAction(action)
{
  return (req, res, next) =>
  {
    const game = findGame(req, res);

    if (!game)
      return;

    if (game.observer.status !== "playing") {
      res.status(409).json({ error: "This game has already ended." });
      return;
    }

    try {
      game.system.executeTurn(action);
      res.json(getGameState(game));
    }
    catch (error)
    {
      if (error instanceof BattleActionError) {
        res.status(400).json({ error: error.message });
        return;
      }

      next(error);
    }
  };
}



let ID = 1;
const port = 3000;
const app = express();
const games = new Map();
let record = createRecord();
const clientDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), "../client");

app.use(express.json());
app.use(cookieParser());
app.use(express.static(clientDirectory));

app.post("/start", (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";

  if (!name) {
    res.status(400).json({ error: "A player name is required." });
    return;
  }

  const game = createGame(name);
  res.cookie("gameId", String(game.id), {
    httpOnly: true,
    sameSite: "lax",
    path: "/"
  });
  res.status(201).json(getGameState(game));
});

app.get("/state", (req, res) => {
  const game = findGame(req, res);

  if (game) {
    res.json(getGameState(game));
  }
});

app.get("/record", (req, res) => {
  res.json(record);
});

app.post("/attack", handleAction("attack"));
app.post("/magic", handleAction("magic"));
app.post("/heal", handleAction("heal"));

app.listen(port, () => {
  console.log(`Monster Arena server listening at http://localhost:${port}`);
});
