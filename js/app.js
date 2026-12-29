(() => {
  let saved = read();
  let state = saved || { screen: "home", settings: { ...DEFAULT }, game: null };
  let overlay = null;
  let announcedRule = null;
  function read() {
    try {
      return JSON.parse(localStorage.getItem("lastCallState"));
    } catch {
      return null;
    }
  }
  function save() {
    try {
      localStorage.setItem("lastCallState", JSON.stringify(state));
    } catch {}
  }
  function esc(s) {
    return String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  }
  function dist(n) {
    let m = n <= 5 ? 1 : n <= 9 ? 2 : n <= 13 ? 3 : n <= 17 ? 4 : 5;
    return { m, d: 1, c: n - m - 1 };
  }
  function render() {
    let app = document.getElementById("app");
    let top = `<div class="top">
      <div class="brand">BOOZY MAFIA</div>
      <div class="top-actions">${state.game ? `<button class="iconbtn" onclick="ui.rules()">RULES (${state.game.rules.length})</button>` : ""}<button class="iconbtn" onclick="ui.settings()">SETTINGS</button>
      </div>
      </div>`;
    let body = "";
    if (state.screen === "home") body = home();
    else if (state.screen === "setup") body = setup();
    else if (state.screen === "roles") body = roles();
    else if (state.screen === "game") body = game();
    else if (state.screen === "banish") body = banish();
    else if (state.screen === "roundEnd") body = roundEnd();
    app.innerHTML = `<div class="shell">${top}<main class="main">${body}</main>
      </div>${overlay ? modal() : ""}`;
  }
  function home() {
    return `
      <h1 class="title">BOOZY<br>
      <span>MAFIA</span>
      </h1>
      <div class="actions">
      <button class="btn full" onclick="ui.setup()">START NEW GAME</button>${state.game ? `<button class="btn secondary full" onclick="ui.continue()">CONTINUE GAME · ROUND ${state.game.round}</button>` : ""}<button class="btn ghost full" onclick="ui.how()">HOW TO PLAY</button>
      </div>`;
  }
  function setup() {
    let n = state.setupN || 8,
      d = dist(n);
    return `<div class="setup-heading"><p class="eyebrow">Round up the crew</p>
      <h2>How many players?</h2></div>
      <section class="card stack">
      <div class="field">
      <label for="count">Players</label>
      <input id="count" type="range" min="4" max="20" value="${n}" oninput="ui.count(this.value)">
      <div class="row player-range-labels">
      <span class="muted">4 players</span>
      <span class="muted">20 players</span>
      </div>
      <b id="countLabel" class="player-count-label">${n} players</b>
      </div>
      <div class="distribution">
      <div class="dist">
      <b>${d.m}</b>
      <span>MURDERER${d.m === 1 ? "" : "S"}</span>
      </div>
      <div class="dist">
      <b>${d.d}</b>
      <span>DOCTOR</span>
      </div>
      <div class="dist">
      <b>${d.c}</b>
      <span>CIVILIANS</span>
      </div>
      </div>
      </section>
      <div class="actions">
      <button class="btn full" onclick="ui.begin()">ASSIGN SECRET ROLES</button>
      <button class="btn ghost full" onclick="ui.home()">BACK</button>
      </div>`;
  }
  function roles() {
    let g = state.game;
    if (g.roleIndex >= g.roles.length)
      return `<div class="role-heading"><p class="eyebrow">Everyone has a secret</p>
      <h2>Let the night begin.</h2></div>
      <div class="actions">
      <button class="btn full" onclick="ui.startRound()">BEGIN ROUND 1</button>
      </div>`;
    let current = g.revealed ? g.roles[g.roleIndex] : null;
    return `<div class="role-heading"><p class="eyebrow">Player ${g.roleIndex + 1} of ${g.roles.length}</p>
      <h2>${g.revealed ? "Your secret role" : "Pass the phone"}</h2></div>
      <div class="card" style="text-align:center">${
        g.revealed
          ? `<div class="role ${current === "Murderer" ? "murderer" : ""}">${esc(current)}</div>
      <p class="muted">Keep it secret.</p>
      <button class="btn secondary full" onclick="ui.hideRole()">HIDE MY ROLE</button>`
          : `<button class="btn full" onclick="ui.reveal()">REVEAL MY ROLE</button>`
      }</div>`;
  }
  function game() {
    let g = state.game,
      ev = g.events[g.eventIndex];
    if (!ev) return roundEnd();
    let isM = ev[0] === "MURDER EVENT";
    let penalties = {
      "WORD ASSOCIATION": "Loser takes 2 sips.",
      CATEGORIES: "Loser takes 2 sips.",
      "FIVE SECOND RULE": "Loser takes 2 sips.",
      "RHYMING CHALLENGE": "Loser takes 2 sips.",
      "BANNED WORD": "Loser takes 2 sips.",
      "TWO TRUTHS AND A LIE": "Wrong guess takes 1 sip.",
      "MOST LIKELY TO": "Most pointed-at takes 2 sips.",
      "NEVER HAVE I EVER": "Anyone who has takes 1 sip.",
      "CONFESSION TIME": "Answer—or take 2 sips.",
      "MAKE SOMEONE LAUGH": "If no one laughs, take 5 sips",
      "TRUTH OR DARE": "Pass—or take 4 sips.",
      "QUESTION MASTER": "Caught answering a question takes 2 sips.",
      "THUMB MASTER": "Last to copy takes 1 sip.",
      "PICK A NUMBER": "Furthest guess takes 2 sips.",
      "STARING CONTEST": "Loser takes 2 sips.",
      WATERFALL: "",
    };
    let penalty = ev[4] || penalties[ev[0]];
    return `<div class="event-meta">
      <span>ROUND ${g.round}</span>
      <span>EVENT ${g.eventIndex + 1} OF ${g.events.length}</span>
      </div>
      <div class="progress">
      <i style="width:${((g.eventIndex + 1) / g.events.length) * 100}%">
      </i>
      </div>
      <section class="card event-card event-box ${isM ? "night" : ""}">
      ${isM ? "" : `<div class="eyebrow">${ev[2] === "rare" ? "A rare toast" : ev[2] === "chaos" ? "Plot twist" : "Your move"}</div>`}
      <h2>${esc(ev[0])}</h2>${isM ? `<p class="night-call">Everyone close your eyes.</p>` : ev[1] ? `<p>${esc(ev[1]).replace(/\n/g, "<br>")}</p>` : ""}${ev[3] ? `<p class="event-prompt">${esc(ev[3])}</p>` : ""}${!isM && penalty ? `<div class="punishment"><span>PUNISHMENT</span><b>${esc(penalty)}</b></div>` : ""}
      </section>${
        isM
          ? `<section class="card" style="margin-top:12px">
      <h3 class="night-question">Did someone die tonight?</h3>
      <div class="choice">
      <button class="btn secondary" onclick="ui.nightResult(true)">YES</button>
      <button class="btn" onclick="ui.nightResult(false)">NO</button>
      </div>
      </section>`
          : `<div class="actions">
      <button class="btn full" onclick="ui.nextEvent()">CONTINUE</button>
      </div>`
      }`;
  }
  function banish() {
    return `<div class="round-heading">
      <p class="eyebrow">ROUND ${state.game.round}</p>
      <h2>ROUND OVER</h2>
      </div>
      <section class="card banish-card">
      <h2>BANISHMENT TIME!</h2>
      <p>The group discusses suspects and votes to banish someone.</p>
      <p>Everyone closes their eyes to vote.</p>
      <div class="punishment"><span>THE BANISHED PLAYER</span><b>Finish your drink—or choose a safer alternative.</b></div>
      </section>
      <div class="actions">
      <button class="btn full" onclick="ui.nextRound()">ROUND COMPLETE</button>
      <button class="btn ghost full" onclick="ui.resumeEvents()">BACK TO EVENTS</button>
      </div>`;
  }
  function roundEnd() {
    let g = state.game;
    return `<div class="round-heading">
      <p class="eyebrow">ROUND ${g.round}</p>
      <h2>ROUND OVER</h2>
      </div>
      <section class="card">
      <div class="row">
      <span class="muted">Night deaths confirmed</span>
      <b style="color:var(--gold)">${g.nightDeaths || 0}</b>
      </div>
      <div class="divider">
      </div>
      <div class="row">
      <span class="muted">Next round event count</span>
      <b style="color:var(--gold)">${Math.max(2, g.playerCount + 4 - (g.nightDeaths || 0))}</b>
      </div>
      <p class="muted event-count-note">Players + 4, minus confirmed night deaths.</p>
      </section>
      <div class="actions">
      <button class="btn full" onclick="ui.dealNext()">DEAL NEXT ROUND</button>
      <button class="btn ghost full" onclick="ui.home()">MAIN MENU</button>
      </div>`;
  }
  function modal() {
    let content = "";
    if (overlay === "settings")
      content = `<div class="row">
      <div>
      <p class="eyebrow">Preferences</p>
      <h2 style="font-size:32px">Settings</h2>
      </div>
      <button class="iconbtn" onclick="ui.close()">CLOSE</button>
      </div>
      <div class="divider">
      </div>
      <div class="settings-grid">
      <label class="row">
      <span>Sound effects</span>
      <input type="checkbox" ${state.settings.sound ? "checked" : ""} onchange="ui.setting('sound',this.checked)">
      </label>
      <label class="row">
      <span>Background music</span>
      <input type="checkbox" ${state.settings.music ? "checked" : ""} onchange="ui.setting('music',this.checked)">
      </label>
      <div class="field">
      <label>Sound volume · ${state.settings.volume}%</label>
      <input type="range" min="0" max="100" value="${state.settings.volume}" oninput="ui.setting('volume',Number(this.value));this.previousElementSibling.textContent='Sound volume · '+this.value+'%'">
      </div>
      <div class="field">
      <label for="penalty">Default penalty</label>
      <select id="penalty" onchange="ui.setting('penalty',this.value)">${["A sip of any drink, or an agreed alternative", "A non-alcoholic sip", "A harmless challenge", "A point", "Custom / agreed by the group"].map((x) => `<option ${x === state.settings.penalty ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>
      </div>
      <div class="notice">Participation is voluntary. Anyone can choose a non-alcoholic option or pass.</div>${state.game ? `<button class="btn ghost" onclick="ui.resetAsk()">RESET ACTIVE GAME</button>` : ""}</div>`;
    else if (overlay === "rules")
      content = `<div class="row">
      <div>
      <p class="eyebrow">House rules</p>
      <h2 style="font-size:32px">Rules in play</h2>
      </div>
      <button class="iconbtn" onclick="ui.close()">CLOSE</button>
      </div>
      <div class="divider">
      </div>${
        state.game.rules.length
          ? `<div class="rule-list">${state.game.rules
              .map(
                (r) => `<div class="rule">
      <div>
      <strong>${esc(r.name)}</strong>
      <small>${r.builtin ? "Built-in" : "Custom"} · ${esc(r.desc || "A rule chosen by the group.")}</small>
      </div>
      </div>`,
              )
              .join("")}</div>`
          : `<p class="muted">No active rules yet. New Rule events can add one.</p>`
      }`;
    else if (overlay === "how")
      content = `<div class="row">
      <div>
      <p class="eyebrow">Quick rules</p>
      <h2 style="font-size:32px">How to play</h2>
      </div>
      <button class="iconbtn" onclick="ui.close()">CLOSE</button>
      </div>
      <div class="divider">
      </div>
      <ol class="listplain">
      <li>Pass the phone to reveal roles.</li>
      <li>Play the shuffled events.</li>
      <li>After the night, tap YES or NO.</li>
      <li>Discuss, vote, and banish.</li>
      </ol> `;
    else if (overlay === "ruleAnnounce")
      content = `<p class="eyebrow">Plot twist</p>
      <h2>NEW RULE!</h2>
      <div class="rule-announcement">
      <h3>${esc(announcedRule?.name || "RULE ADDED")}</h3>
      <p>${esc(announcedRule?.desc || "A new rule is now active.")}</p>
      </div>
      <p class="rule-active">This rule is now active!</p>
      <button class="btn full" onclick="ui.close()">NEXT</button>`;
    else if (overlay === "ruleRemove")
      content = `<div class="row">
      <div>
      <p class="eyebrow">House rules</p>
      <h2 style="font-size:32px">Remove a rule</h2>
      </div>
      <button class="iconbtn" onclick="ui.close()">CLOSE</button>
      </div>
      <p class="muted">Pick a rule to send packing.</p>
      <div class="rule-list">${state.game.rules
        .map(
          (
            r,
            i,
          ) => `<button class="rule" style="text-align:left;color:inherit" onclick="ui.removeRule(${i})">
      <div>
      <strong>${esc(r.name)}</strong>
      <small>${r.builtin ? "Built-in" : "Custom"}</small>
      </div>
      </button>`,
        )
        .join("")}</div>`;
    else if (overlay === "reset")
      content = `<h2 style="font-size:32px">Reset this game?</h2>
      <p class="muted">This clears the current round, roles, and active rules.</p>
      <div class="two">
      <button class="btn ghost" onclick="ui.close()">KEEP GAME</button>
      <button class="btn" onclick="ui.reset()">RESET GAME</button>
      </div>`;
    else if (overlay === "newGame")
      content = `<h2 style="font-size:32px">Start a new game?</h2>
      <p class="muted">This replaces the saved game, including its role assignments and active rules.</p>
      <div class="two">
      <button class="btn ghost" onclick="ui.close()">KEEP GAME</button>
      <button class="btn" onclick="ui.newGame()">START NEW</button>
      </div>`;
    return `<div class="overlay" onclick="if(event.target===this)ui.close()">
      <section class="modal">${content}</section>
      </div>`;
  }
  function openEvent(e) {
    if (e[0] === "NEW RULE") {
      let available = RULES.filter(
        (r) => !state.game.rules.some((active) => active.builtin && active.name === r[0]),
      );
      let picked = available[Math.floor(Math.random() * available.length)];
      if (picked) {
        state.game.rules.push({ name: picked[0], desc: picked[1], builtin: true });
        announcedRule = { name: picked[0], desc: picked[1] };
        save();
      } else {
        announcedRule = { name: "ALL RULES IN PLAY", desc: "Every built-in rule is already active." };
      }
      overlay = "ruleAnnounce";
      render();
    } else if (e[0] === "RULE REMOVAL") {
      if (state.game.rules.length < 2) {
        toast("Not enough active rules to remove one.");
        state.game.events[state.game.eventIndex] = [
          "NOTHING HAPPENS",
          "Nothing to remove.",
          "chaos",
        ];
        save();
        render();
      } else {
        overlay = "ruleRemove";
        render();
      }
    } else render();
  }
  function buildEvents() {
    let g = state.game;
    let count = Math.max(2, g.playerCount + 4 - g.nightDeaths);
    let pool = EVENTS.filter(
      (e) =>
        (e[0] !== "THE ROUND IS ON US" && e[0] !== "RULE REMOVAL") ||
        (e[0] === "RULE REMOVAL" && g.rules.length >= 2),
    );
    let deck = [];
    let used = [];
    while (deck.length < count - 1) {
      let choices = pool.filter((e) => !used.includes(e[0]));
      if (!choices.length) choices = pool;
      if (g.lastEvent && choices.length > 1)
        choices = choices.filter((e) => e[0] !== g.lastEvent);
      let pick = choices[Math.floor(Math.random() * choices.length)];
      deck.push([...pick]);
      used.push(pick[0]);
    }
    if (Math.random() < 0.025 && deck.length)
      deck[Math.floor(Math.random() * deck.length)] = [
        ...EVENTS.find((e) => e[0] === "THE ROUND IS ON US"),
      ];
    let murder = [
      "MURDER EVENT",
      "The group handles the night actions and decides the outcome.",
      "night",
    ];
    deck.splice(Math.floor(Math.random() * (deck.length + 1)), 0, murder);
    return deck;
  }
  window.ui = {
    home() {
      state.screen = "home";
      overlay = null;
      save();
      render();
    },
    setup() {
      if (state.game) {
        overlay = "newGame";
        render();
        return;
      }
      this.newGame();
    },
    newGame() {
      state.game = null;
      state.screen = "setup";
      state.setupN = state.setupN || 8;
      overlay = null;
      render();
    },
    count(v) {
      state.setupN = +v;
      let l = document.getElementById("countLabel");
      if (l) l.textContent = v + " players";
      let n = document.getElementById("count");
      if (n) {
        let d = dist(+v);
        let area = document.querySelector(".distribution");
        area.innerHTML = `<div class="dist">
      <b>${d.m}</b>
      <span>MURDERER${d.m === 1 ? "" : "S"}</span>
      </div>
      <div class="dist">
      <b>1</b>
      <span>DOCTOR</span>
      </div>
      <div class="dist">
      <b>${d.c}</b>
      <span>CIVILIANS</span>
      </div>`;
      }
    },
    begin() {
      let n = state.setupN || 8,
        d = dist(n),
        roles = Array(d.m)
          .fill("Murderer")
          .concat(["Doctor"], Array(d.c).fill("Civilian"));
      for (let i = roles.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [roles[i], roles[j]] = [roles[j], roles[i]];
      }
      state.game = {
        playerCount: n,
        roles,
        roleIndex: 0,
        revealed: false,
        round: 0,
        eventIndex: 0,
        events: [],
        rules: [],
        nightDeaths: 0,
        lastEvent: null,
      };
      state.screen = "roles";
      save();
      render();
    },
    reveal() {
      state.game.revealed = true;
      render();
    },
    hideRole() {
      state.game.revealed = false;
      state.game.roleIndex++;
      save();
      render();
    },
    continue() {
      state.screen =
        state.game.roleIndex < state.game.roles.length
          ? "roles"
          : state.game.events.length
            ? state.game.eventIndex >= state.game.events.length
              ? "banish"
              : "game"
            : "roundEnd";
      render();
    },
    startRound() {
      state.game.round = 1;
      state.game.events = buildEvents();
      state.game.eventIndex = 0;
      state.screen = "game";
      save();
      let first = state.game.events[0];
      if (
        first[0] === "NEW RULE" ||
        first[0] === "RULE REMOVAL"
      )
        openEvent(first);
      else render();
    },
    nextEvent() {
      let g = state.game;
      let ev = g.events[g.eventIndex];
      g.lastEvent = ev && ev[0];
      g.eventIndex++;
      if (g.eventIndex >= g.events.length) {
        state.screen = "banish";
      } else {
        let next = g.events[g.eventIndex];
        if (
          next[0] === "NEW RULE" ||
          next[0] === "RULE REMOVAL"
        ) {
          state.screen = "game";
          openEvent(next);
          return;
        }
      }
      save();
      render();
    },
    nightResult(died) {
      if (died) state.game.nightDeaths++;
      this.nextEvent();
    },
    openBanish() {
      state.screen = "banish";
      save();
      render();
    },
    resumeEvents() {
      state.screen = "game";
      render();
    },
    nextRound() {
      state.screen = "roundEnd";
      save();
      render();
    },
    dealNext() {
      state.game.round++;
      state.game.events = buildEvents();
      state.game.eventIndex = 0;
      state.screen = "game";
      save();
      let first = state.game.events[0];
      if (
        first[0] === "NEW RULE" ||
        first[0] === "RULE REMOVAL"
      )
        openEvent(first);
      else render();
    },
    settings() {
      overlay = "settings";
      render();
    },
    rules() {
      overlay = "rules";
      render();
    },
    how() {
      overlay = "how";
      render();
    },
    close() {
      overlay = null;
      save();
      render();
    },
    setting(k, v) {
      state.settings[k] = v;
      save();
    },
    resetAsk() {
      overlay = "reset";
      render();
    },
    reset() {
      state.game = null;
      state.screen = "home";
      overlay = null;
      save();
      render();
    },
    removeRule(i) {
      state.game.rules.splice(i, 1);
      overlay = null;
      save();
      render();
    },
  };
  function toast(s) {
    let t = document.createElement("div");
    t.className = "toast";
    t.textContent = s;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2400);
  }
  render();
})();
