const form = document.querySelector("form.player");
const playerNameInput = document.getElementById("playerName");
const continueButton = document.querySelector("#continue button");

form.addEventListener("submit", sendUsername);
continueButton.addEventListener("click", continueGame);

async function sendUsername(event) {
    event.preventDefault();

    const name = playerNameInput.value.trim();
    if (!name) {
        alert("Inserisci un nome utente.");
        return;
    }

    try {
        const response = await fetch("/start", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name })
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error ?? "Impossibile avviare la partita");
        }

        window.location.assign("/game.html");
    } catch (error) {
        alert(error instanceof Error ? error.message : "Errore di connessione al server");
    }
}

async function continueGame() {
    try {
        const response = await fetch("/state");
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error ?? "Non c'è una partita da riprendere.");
        }

        window.location.assign("/game.html");
    } catch (error) {
        alert(error instanceof Error ? error.message : "Errore di connessione al server");
    }
}