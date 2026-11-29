const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const LIMIT = 5000;

const WORKOUTS = [
  ["Rest", ["Easy 20-minute walk", "Gentle stretching"]],
  ["Chest, shoulders, arms", ["Push-ups: 4 sets (as many clean reps as you can, leave 2 spare)", "Pike push-ups: 3 × 6–10", "Chair dips (sturdy chair): 3 × 8–12", "Plank: 3 × 30 seconds"]],
  ["Legs", ["Squats: 4 × 15–20", "Reverse lunges: 3 × 10 each leg", "Glute bridges: 3 × 15", "Calf raises: 3 × 20"]],
  ["Recovery", ["Brisk 20-minute walk", "Stretch legs, chest and back"]],
  ["Back and arms", ["Backpack rows (bag filled with books): 4 × 10–15", "Backpack curls: 3 × 12", "Superman holds: 3 × 20 seconds", "Push-ups: 2 easy sets"]],
  ["Legs and core", ["Split squats: 3 × 10 each leg", "Backpack squats: 3 × 15", "Leg raises: 3 × 10", "Side plank: 3 × 20 seconds each side"]],
  ["Full body", ["Push-ups: 3 sets", "Squats: 3 × 20", "Backpack rows: 3 × 12", "Plank: 3 × 40 seconds"]]
];

// Index matches DAYS (0 = Sunday)
const LUNCH_STYLE = ["vegetable soup", "vegetable soup", "rice", "ewedu soup", "ugu soup", "spinach soup", "rice"];
const EGG_DAYS = [0, 3];
const RICE_DAYS = [2, 6];

function plan(d) {
  const rice = RICE_DAYS.includes(d);
  const egg = EGG_DAYS.includes(d) ? " Add 1 egg (boiled or fried with pepper and onion)." : "";
  const lunch = rice
    ? "Rice (150 g dry) with soybean (40 g) pepper stew and greens."
    : `Eba (100 g garri) with ${LUNCH_STYLE[d]}, thickened with ground cooked soybeans (40 g).`;
  return [
    ["5:45", "Wake up", "Drink a big cup of water."],
    ["6:00", d === 0 || d === 3 ? "Light movement (20 min)" : "Exercise (30 min)", WORKOUTS[d][0] + ". See the list below."],
    ["6:40", "Bathe and dress", "Pack your lunch and snack."],
    ["7:00", "Breakfast", "Beans (50 g) and soybeans (30 g) with a little palm oil, onion and pepper." + egg],
    ["8:00", d === 0 || d === 6 ? "Plan your day" : "Head to work", d === 0 ? "Sunday: shop and soak beans for tomorrow." : d === 6 ? "Prepare food and rest well." : "Be there by 9:00. Leave earlier if your trip is long."],
    ["13:00", "Lunch", lunch],
    ["16:00", "Snack", `Groundnuts (about 20 g) with soaked garri (${rice ? 75 : 50} g garri).`],
    ["19:30", "Dinner", "Beans (50 g) and soybeans (30 g) porridge with plenty of greens."],
    ["22:00", "Sleep", "Soak tomorrow's beans and soybeans first."]
  ];
}

const SHOP = [
  ["Brown beans", "700 g", 1300],
  ["Soybeans", "700 g", 900],
  ["Garri", "900 g", 600],
  ["Rice", "300 g", 400],
  ["Eggs", "2", 450],
  ["Groundnuts", "150 g", 400],
  ["Palm oil", "150 ml", 300],
  ["Greens, pepper, onion", "for the week", 500]
];

// Storage can be unavailable (private mode), so fail quietly
const load = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const $ = id => document.getElementById(id);

const now = new Date();
let selected = now.getDay();

// The calendar date of the chosen weekday in the current Monday–Sunday week
function dateKey(d) {
  const date = new Date(now);
  date.setDate(now.getDate() + ((d + 6) % 7) - ((now.getDay() + 6) % 7));
  return `done-${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function render() {
  const items = plan(selected);
  const done = load(dateKey(selected), []);
  $("dayName").textContent = DAYS[selected];
  $("schedule").innerHTML = items.map(([time, title, text], i) =>
    `<li><label><input type="checkbox" data-i="${i}" ${done.includes(i) ? "checked" : ""}><span><b>${time} · ${title}</b><br>${text}</span></label></li>`).join("");
  $("workoutName").textContent = WORKOUTS[selected][0];
  $("workout").innerHTML = WORKOUTS[selected][1].map(x => `<li>${x}</li>`).join("");
  [...$("days").children].forEach(b => b.setAttribute("aria-pressed", Number(b.dataset.d) === selected));
  progress();
}

function progress() {
  const boxes = [...document.querySelectorAll("#schedule input")];
  const n = boxes.filter(b => b.checked).length;
  $("bar").max = boxes.length;
  $("bar").value = n;
  $("count").textContent = `${n} of ${boxes.length} done`;
}

$("date").textContent = now.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" });

[1, 2, 3, 4, 5, 6, 0].forEach(d => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = DAYS[d].slice(0, 3);
  b.dataset.d = d;
  b.onclick = () => { selected = d; render(); };
  $("days").appendChild(b);
});

$("schedule").addEventListener("change", () => {
  const done = [...document.querySelectorAll("#schedule input:checked")].map(b => Number(b.dataset.i));
  save(dateKey(selected), done);
  progress();
});

let prices = load("prices", SHOP.map(x => x[2]));

function total() {
  const sum = prices.reduce((a, b) => a + b, 0);
  const left = LIMIT - sum;
  $("total").textContent = `Total ₦${sum.toLocaleString()} · ` + (left >= 0 ? `₦${left.toLocaleString()} left` : `₦${(-left).toLocaleString()} over your limit`);
  $("total").className = left < 0 ? "over" : "";
}

function renderShop() {
  $("shop").innerHTML = SHOP.map(([name, qty], i) =>
    `<tr><td>${name}</td><td>${qty}</td><td><input type="number" min="0" step="50" inputmode="numeric" aria-label="${name} price" data-i="${i}" value="${prices[i]}"></td></tr>`).join("");
  total();
}

$("shop").addEventListener("input", e => {
  prices[e.target.dataset.i] = Math.max(0, Number(e.target.value) || 0);
  save("prices", prices);
  total();
});

$("reset").onclick = () => { prices = SHOP.map(x => x[2]); save("prices", prices); renderShop(); };

render();
renderShop();
