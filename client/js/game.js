document.querySelector('[data-action="attack"]').addEventListener("click", attack);
document.querySelector('[data-action="magic"]').addEventListener("click", magic);
document.querySelector('[data-action="heal"]').addEventListener("click", heal);

const playerName = document.querySelector(".name.player");
const monsterName = document.querySelector(".name.monster");
const playerHealth = document.querySelector(".player .health_bar");
const playerMana = document.querySelector(".player .mana_bar");
const monsterHealth = document.querySelector(".monster .health_bar");
const playerMessage = document.querySelector(".player .message");
const monsterMessage = document.querySelector(".monster .message");

loadGame();

function attack() {
    sendAction("attack");
}

function magic() {
    sendAction("magic");
}

function heal() {
    sendAction("heal");
}

async function sendAction(action) {
    try {
        showGame(await requestJson(`/${action}`, { method: "POST" }));
    } catch (error) {
        playerMessage.textContent = error instanceof Error
            ? error.message
            : "Errore di connessione al server";
    }
}

async function loadGame() {
    try {
        showGame(await getState());
    } catch (error) {
        playerMessage.textContent = error instanceof Error
            ? error.message
            : "Errore di connessione al server";
        window.setTimeout(() => window.location.assign("/"), 2000);
    }
}

async function getRecord() {
    return requestJson("/record");
}

async function getState() {
    return requestJson("/state");
}

async function requestJson(url, options) {
    const response = await fetch(url, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error ?? "Richiesta non riuscita.");
    }

    return result;
}

function showGame({ battle, message, status }) {
    const player = battle.players[0];
    const monster = battle.monsters[0];

    playerName.textContent = player.name;
    playerHealth.max = player.stats.mhp;
    playerHealth.value = player.stats.hp;
    playerMana.max = player.stats.mmp;
    playerMana.value = player.stats.mp;
    monsterName.textContent = monster.name;
    monsterHealth.max = monster.stats.mhp;
    monsterHealth.value = monster.stats.hp;
    playerMessage.textContent = message;
    monsterMessage.textContent = "";

    document.querySelectorAll("[data-action]").forEach(button => {
        button.disabled = status !== "playing";
    });

    if (status === "lost") {
        window.location.assign("/");
    }
}

