const { response } = require("express");

document.querySelector('[data-action="attack"]').addEventListener("click", attack);
document.querySelector('[data-action="magic"]').addEventListener("click", magic);
document.querySelector('[data-action="heal"]').addEventListener("click", heal);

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
        const response = await fetch(`/${action}`, { method: "POST" });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.error);
        }
    } catch (error) {
        alert(error instanceof Error ? error.message : "Errore di connessione al server");
    }
}

async function getRecord() {
    try {
        const response = await fetch("/record", { method: "GET" });

        if (!response.ok) {
            throw new Error(result.error);
        }

        return response.json();
    }
    catch (error) {
        alert(error instanceof Error ? error.message : "Errore di connessione al server");
    }
}

async function getState() {
    try {
        const response = await fetch("/state", { method: "GET" });

        if (!response.ok) {
            throw new Error(result.error);
        }

        return response.json();
    }
    catch (error) {
        alert(error instanceof Error ? error.message : "Errore di connessione al server");
    }
}