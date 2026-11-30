const form = document.querySelector("form.player");
const playerNameInput = document.getElementById("playerName");

form.addEventListener("submit", sendUsername);

async function sendUsername(event) {
    const name = playerNameInput.value.trim();
    if (!name) {
        alert(error instanceof Error ? error.message : "Inserisci un nome utente...");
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
            throw new Error(result.error ?? "Impossibile avviare la partita.");
        }

        window.location.assign("/game.html");
    } catch (error) {
        alert(error instanceof Error ? error.message : "Errore di connessione al server");
    }
}