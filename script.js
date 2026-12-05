
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const defaultGames = [
    {
        id: 1,
        name: "Cyberpunk 2077",
        description: "Explore uma cidade futurista em uma aventura de mundo aberto.",
        image: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=85",
        url: "",
        category: "Aventura"
    },
    {
        id: 2,
        name: "Forza Horizon",
        description: "Experimente corridas e exploração em um mundo aberto.",
        image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=700&q=85",
        url: "",
        category: "Corrida"
    },
    {
        id: 3,
        name: "Space Explorer",
        description: "Explore paisagens e ambientes espaciais.",
        image: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=700&q=85",
        url: "",
        category: "Exploração"
    },
    {
        id: 4,
        name: "Dark World",
        description: "Descubra um mundo misterioso.",
        image: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=700&q=85",
        url: "",
        category: "Aventura"
    }
];

let games = loadGames();
let selectedGame = null;
let recentIds = JSON.parse(localStorage.getItem("zaven_recent") || "[]");

function loadGames() {
    try {
        const saved = localStorage.getItem("zaven_games");
        return saved ? JSON.parse(saved) : defaultGames;
    } catch {
        return defaultGames;
    }
}

function saveGames() {
    localStorage.setItem("zaven_games", JSON.stringify(games));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// NAVEGAÇÃO

function navigate(page) {
    const target = document.getElementById(page);

    if (!target || !target.classList.contains("page")) return;

    $$(".page").forEach(p => p.classList.remove("active"));
    target.classList.add("active");

    $$(".nav-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.page === page);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });

    history.replaceState(null, "", "#" + page);
}

$$("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        navigate(button.dataset.page);
    });
});

// RELÓGIO

function updateClock() {
    $("#clock").textContent = new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

updateClock();
setInterval(updateClock, 1000);

// NOTIFICAÇÕES

let toastTimeout;

function notify(message) {
    const toast = $("#toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// BIBLIOTECA DE JOGOS

function renderGames() {
    const recentContainer = $("#recentGames");
    const allContainer = $("#allGames");
    const storeContainer = $("#storeGames");

    const createCard = game => `
        <article class="game-card" data-game-id="${game.id}" tabindex="0">
            <img src="${escapeHTML(game.image)}"
                 alt="${escapeHTML(game.name)}"
                 loading="lazy"
                 onerror="this.src='https://placehold.co/500x700/111827/ffffff?text=ZAVEN'">
            <div class="game-card-info">
                <h3>${escapeHTML(game.name)}</h3>
                <p>${escapeHTML(game.category || "Jogo")}</p>
            </div>
        </article>
    `;

    const recentGames = recentIds
        .map(id => games.find(game => game.id === id))
        .filter(Boolean);

    recentContainer.innerHTML = recentGames.length
        ? recentGames.map(createCard).join("")
        : `<p style="color:var(--muted);font-size:13px">Seus jogos recentes aparecerão aqui.</p>`;

    allContainer.innerHTML = games.length
        ? games.map(createCard).join("")
        : `<p style="color:var(--muted)">Sua biblioteca está vazia.</p>`;

    storeContainer.innerHTML = games.length
        ? games.map(createCard).join("")
        : `<p style="color:var(--muted)">Nenhum jogo disponível.</p>`;

    $$(".game-card").forEach(card => {
        card.addEventListener("click", () => {
            const game = games.find(g => g.id === Number(card.dataset.gameId));
            if (game) openGame(game);
        });

        card.addEventListener("keydown", event => {
            if (event.key === "Enter") card.click();
        });
    });
}

function openGame(game) {
    selectedGame = game;

    $("#modalTitle").textContent = game.name;
    $("#modalDescription").textContent = game.description || "Sem descrição.";
    $("#modalImage").src = game.image;

    $("#gameModal").classList.add("open");

    $("#playGame").textContent = game.url
        ? "ABRIR JOGO →"
        : "NENHUM LINK CADASTRADO";
}

function closeGameModal() {
    $("#gameModal").classList.remove("open");
    selectedGame = null;
}

$("#closeModal").addEventListener("click", closeGameModal);

$("#gameModal").addEventListener("click", event => {
    if (event.target === $("#gameModal")) closeGameModal();
});

// ABRIR JOGO

$("#playGame").addEventListener("click", () => {
    if (!selectedGame) return;

    if (!selectedGame.url) {
        notify("Adicione um endereço para este jogo.");
        return;
    }

    let url;

    try {
        url = new URL(selectedGame.url);
    } catch {
        notify("Endereço inválido.");
        return;
    }

    if (!["https:", "http:"].includes(url.protocol)) {
        notify("Endereço não permitido.");
        return;
    }

    recentIds = [
        selectedGame.id,
        ...recentIds.filter(id => id !== selectedGame.id)
    ].slice(0, 8);

    localStorage.setItem("zaven_recent", JSON.stringify(recentIds));

    window.open(url.href, "_blank", "noopener,noreferrer");

    renderGames();
    closeGameModal();
});

// REMOVER JOGO

$("#removeGame").addEventListener("click", () => {
    if (!selectedGame) return;

    const id = selectedGame.id;

    games = games.filter(game => game.id !== id);
    recentIds = recentIds.filter(gameId => gameId !== id);

    saveGames();
    localStorage.setItem("zaven_recent", JSON.stringify(recentIds));

    renderGames();
    closeGameModal();

    notify("Jogo removido da biblioteca.");
});

// ADICIONAR JOGO

$("#addGameBtn").addEventListener("click", () => {
    $("#addModal").classList.add("open");
});

$("#closeAddModal").addEventListener("click", () => {
    $("#addModal").classList.remove("open");
});

$("#addModal").addEventListener("click", event => {
    if (event.target === $("#addModal")) {
        $("#addModal").classList.remove("open");
    }
});

$("#gameForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = $("#newGameName").value.trim();
    const image = $("#newGameImage").value.trim();
    const url = $("#newGameUrl").value.trim();
    const description = $("#newGameDescription").value.trim();

    if (!name) return;

    for (const value of [image, url]) {
        if (!value) continue;

        try {
            const parsed = new URL(value);

            if (!["https:", "http:"].includes(parsed.protocol)) {
                throw new Error("URL inválida");
            }
        } catch {
            notify("Verifique os endereços informados.");
            return;
        }
    }

    games.push({
        id: Date.now(),
        name,
        description,
        image: image || "https://placehold.co/500x700/111827/ffffff?text=ZAVEN",
        url,
        category: "Personalizado"
    });

    saveGames();
    renderGames();

    $("#gameForm").reset();
    $("#addModal").classList.remove("open");

    notify("Jogo adicionado à biblioteca!");
});

// PESQUISA

$("#gameSearch").addEventListener("input", event => {
    const search = event.target.value.toLowerCase();

    $$("#allGames .game-card").forEach(card => {
        const name = card.querySelector("h3").textContent.toLowerCase();

        card.style.display = name.includes(search) ? "" : "none";
    });
});

// CONFIGURAÇÕES

$$(".setting-tab").forEach(button => {
    button.addEventListener("click", () => {
        $$(".setting-tab").forEach(tab => tab.classList.remove("active"));
        $$(".setting-panel").forEach(panel => panel.classList.remove("active"));

        button.classList.add("active");
        $("#" + button.dataset.tab).classList.add("active");
    });
});

// CORES

$$(".color-option").forEach(button => {
    button.addEventListener("click", () => {
        const color = button.dataset.color;

        document.documentElement.style.setProperty("--accent", color);

        localStorage.setItem("zaven_accent", color);

        $$(".color-option").forEach(option => {
            option.classList.remove("selected");
        });

        button.classList.add("selected");

        notify("Cor atualizada.");
    });
});

// PAPÉIS DE PAREDE

const wallpapers = [
    "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=2200&q=90",
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=2200&q=90",
    "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2200&q=90"
];

function setWallpaper(index) {
    if (!wallpapers[index]) return;

    $("#background").style.backgroundImage = `url("${wallpapers[index]}")`;

    localStorage.setItem("zaven_wallpaper", index);

    notify("Papel de parede atualizado.");
}

$$(".wallpaper").forEach(button => {
    button.addEventListener("click", () => {
        setWallpaper(Number(button.dataset.wall));
    });
});

// ANIMAÇÕES

$("#animationsToggle").addEventListener("change", event => {
    document.body.classList.toggle("no-animations", !event.target.checked);

    localStorage.setItem("zaven_animations", event.target.checked);
});

// RELÓGIO VISÍVEL

$("#clockToggle").addEventListener("change", event => {
    $("#clock").style.display = event.target.checked ? "" : "none";

    localStorage.setItem("zaven_clock", event.target.checked);
});

// LIMPAR DADOS

$("#clearData").addEventListener("click", () => {
    const confirmed = confirm(
        "Deseja apagar sua biblioteca personalizada e as configurações do ZAVEN?"
    );

    if (!confirmed) return;

    [
        "zaven_games",
        "zaven_recent",
        "zaven_accent",
        "zaven_wallpaper",
        "zaven_animations",
        "zaven_clock"
    ].forEach(key => localStorage.removeItem(key));

    location.reload();
});

// PERFIL

$("#profileBtn").addEventListener("click", () => {
    notify("Perfil pessoal ZAVEN — em desenvolvimento.");
});

// TECLADO

document.addEventListener("keydown", event => {
    if (
        ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
    ) return;

    if (event.key === "Escape") {
        closeGameModal();
        $("#addModal").classList.remove("open");
        return;
    }

    const shortcuts = {
        "1": "home",
        "2": "games",
        "3": "media",
        "4": "store",
        "5": "settings"
    };

    if (shortcuts[event.key]) {
        navigate(shortcuts[event.key]);
    }
});

// RESTAURAR CONFIGURAÇÕES

function restoreSettings() {
    const accent = localStorage.getItem("zaven_accent");

    if (accent) {
        document.documentElement.style.setProperty("--accent", accent);

        $$(".color-option").forEach(button => {
            button.classList.toggle(
                "selected",
                button.dataset.color === accent
            );
        });
    }

    const wallpaper = Number(
        localStorage.getItem("zaven_wallpaper") || 0
    );

    $("#background").style.backgroundImage =
        `url("${wallpapers[wallpaper] || wallpapers[0]}")`;

    const animations = localStorage.getItem("zaven_animations");

    if (animations !== null) {
        $("#animationsToggle").checked = animations === "true";
    }

    document.body.classList.toggle(
        "no-animations",
        !$("#animationsToggle").checked
    );

    const clock = localStorage.getItem("zaven_clock");

    if (clock !== null) {
        $("#clockToggle").checked = clock === "true";
    }

    $("#clock").style.display =
        $("#clockToggle").checked ? "" : "none";
}

// INICIALIZAÇÃO

restoreSettings();
renderGames();

const initialPage = location.hash.replace("#", "");

if (document.getElementById(initialPage)?.classList.contains("page")) {
    navigate(initialPage);
} else {
    navigate("home");
}

console.log("ZAVEN Gaming System iniciado.");
