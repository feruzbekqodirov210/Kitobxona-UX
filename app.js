// Kitobxona UX — barqaror, oddiy JavaScript
const interviewQuestions = [
  "Bo‘sh vaqtingizda odatda nimalar bilan shug‘ullanasiz va yangi ma’lumot yoki kitoblarni qayerdan topasiz?",
  "Maktabdagi dars yoki mustaqil tayyorgarlik uchun kerakli kitob va ma’lumotlarni qanday izlaysiz?",
  "Kutubxonadan foydalanganingizda qanday qiyinchiliklarga duch kelasiz? Biror misol keltira olasizmi?",
  "Sizga kerakli kitobni topish jarayonida nimalar yordam beradi va nimalar vaqtni oladi?",
  "Maktab kutubxonasi xizmatlarini yaxshilash uchun qanday o‘zgarishlarni taklif qilgan bo‘lardingiz?"
];

const STORAGE_KEY = "kitobxonaUxInterviews_v2";
const RUBRIC_KEY = "kitobxonaUxRubric_v2";
const $ = (id) => document.getElementById(id);

function readInterviews() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch (error) { return []; }
}
function writeInterviews(items) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); return true; }
  catch (error) { return false; }
}

if ($("date")) $("date").value = new Date().toISOString().slice(0, 10);

function renderResults() {
  const items = readInterviews();
  if ($("respondentCount")) $("respondentCount").textContent = items.length;
  if ($("archiveLabel")) $("archiveLabel").textContent = items.length ? `${items.length} ta suhbat` : "Hozircha yozuv yo‘q";
  const root = $("resultsList");
  if (!root) return;
  root.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.innerHTML = '<span>▤</span><b>Hali intervyu saqlanmagan</b><p>Birinchi suhbatni yuqoridagi forma orqali kiriting.</p>';
    root.append(empty);
    return;
  }
  items.slice().reverse().forEach((item) => {
    const row = document.createElement("div");
    row.className = "result-item";
    const info = document.createElement("div");
    const title = document.createElement("b");
    title.textContent = item.participant || "Ishtirokchi";
    const meta = document.createElement("small");
    meta.textContent = `${item.grade || "Sinf ko‘rsatilmagan"} · ${item.date} · ${item.answers.filter(Boolean).length}/5 javob`;
    info.append(title, meta);
    const del = document.createElement("button");
    del.className = "delete-btn";
    del.type = "button";
    del.textContent = "O‘chirish";
    del.addEventListener("click", () => {
      if (confirm("Ushbu intervyuni o‘chirishni xohlaysizmi?")) {
        writeInterviews(readInterviews().filter(x => x.id !== item.id));
        renderResults();
      }
    });
    row.append(info, del);
    root.append(row);
  });
}

if ($("saveBtn")) $("saveBtn").addEventListener("click", () => {
  const answers = interviewQuestions.map((_, i) => $(`answer${i}`)?.value.trim() || "");
  const participant = $("participant")?.value.trim() || "";
  const msg = $("formMessage");
  if (answers.some(a => !a)) {
    msg.textContent = "Iltimos, barcha 5 savolga javoblarni kiriting.";
    msg.style.color = "#bd4d4d";
    return;
  }
  const items = readInterviews();
  items.push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    participant,
    grade: $("grade")?.value.trim() || "",
    date: $("date")?.value || "",
    answers,
    questions: interviewQuestions
  });
  if (!writeInterviews(items)) {
    msg.textContent = "Brauzer ma’lumotni saqlay olmadi. Maxfiy rejimni o‘chirib qayta urinib ko‘ring.";
    msg.style.color = "#bd4d4d";
    return;
  }
  msg.textContent = "Intervyu muvaffaqiyatli saqlandi!";
  msg.style.color = "var(--green)";
  $("participant").value = "";
  $("grade").value = "";
  interviewQuestions.forEach((_, i) => { $(`answer${i}`).value = ""; });
  renderResults();
});

if ($("clearBtn")) $("clearBtn").addEventListener("click", () => {
  if (confirm("Formadagi kiritilgan ma’lumotlarni tozalaysizmi?")) {
    $("participant").value = "";
    $("grade").value = "";
    interviewQuestions.forEach((_, i) => { $(`answer${i}`).value = ""; });
    $("formMessage").textContent = "";
  }
});

const checks = Array.from(document.querySelectorAll(".rubric-check"));
function updateScore() {
  const score = checks.filter(c => c.checked).length;
  if ($("scoreTotal")) $("scoreTotal").textContent = `${score} / 5 ball`;
  if ($("rubricResult")) $("rubricResult").textContent = `${score} / 5`;
  try { localStorage.setItem(RUBRIC_KEY, JSON.stringify(checks.map(c => c.checked))); } catch (e) {}
}
try {
  const saved = JSON.parse(localStorage.getItem(RUBRIC_KEY) || "[]");
  checks.forEach((c, i) => { c.checked = !!saved[i]; });
} catch (e) {}
checks.forEach(c => c.addEventListener("change", updateScore));
updateScore();

if ($("exportBtn")) $("exportBtn").addEventListener("click", () => {
  const data = readInterviews();
  const blob = new Blob([JSON.stringify({
    project: "Kitobxona UX",
    exportedAt: new Date().toISOString(),
    interviews: data
  }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "kitobxona-ux-intervyular.json";
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

renderResults();
