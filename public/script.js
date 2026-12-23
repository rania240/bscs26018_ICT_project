const chat = document.getElementById("chat");
const input = document.getElementById("input");
const button = document.getElementById("send");
const newChatButton = document.getElementById("new-chat");
const welcome = document.getElementById("welcome");

// One id per page load = one chat. Refreshing the page (or clicking New Chat) starts a new chat.
let sessionId = crypto.randomUUID();

function createAvatar(who) {
  const avatar = document.createElement("div");
  avatar.className = "avatar " + who;
  avatar.setAttribute("aria-hidden", "true");

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.9");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");

  if (who === "user") {
    const head = document.createElementNS(svgNS, "circle");
    head.setAttribute("cx", "12");
    head.setAttribute("cy", "8");
    head.setAttribute("r", "4");

    const body = document.createElementNS(svgNS, "path");
    body.setAttribute("d", "M4 20c0-4 3.6-6 8-6s8 2 8 6");

    svg.appendChild(head);
    svg.appendChild(body);
  } else {
    const rect = document.createElementNS(svgNS, "rect");
    rect.setAttribute("x", "4");
    rect.setAttribute("y", "6");
    rect.setAttribute("width", "16");
    rect.setAttribute("height", "12");
    rect.setAttribute("rx", "4");

    const eyeLeft = document.createElementNS(svgNS, "circle");
    eyeLeft.setAttribute("cx", "9.5");
    eyeLeft.setAttribute("cy", "12");
    eyeLeft.setAttribute("r", "1");

    const eyeRight = document.createElementNS(svgNS, "circle");
    eyeRight.setAttribute("cx", "14.5");
    eyeRight.setAttribute("cy", "12");
    eyeRight.setAttribute("r", "1");

    const antenna = document.createElementNS(svgNS, "path");
    antenna.setAttribute("d", "M12 6V3");

    svg.appendChild(antenna);
    svg.appendChild(rect);
    svg.appendChild(eyeLeft);
    svg.appendChild(eyeRight);
  }

  avatar.appendChild(svg);
  return avatar;
}

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function createTypingIndicator() {
  const container = document.createElement("span");
  container.className = "typing-indicator";
  container.setAttribute("aria-label", "Thinking...");

  const srText = document.createElement("span");
  srText.className = "sr-only";
  srText.textContent = "Thinking...";
  container.appendChild(srText);

  for (let i = 0; i < 3; i += 1) {
    const dot = document.createElement("span");
    dot.className = "typing-dot";
    dot.setAttribute("aria-hidden", "true");
    container.appendChild(dot);
  }

  return container;
}

function addMessage(text, who) {
  if (welcome) welcome.classList.add("hidden");

  const row = document.createElement("div");
  row.className = "msg-row " + who;

  const avatar = createAvatar(who);

  const content = document.createElement("div");
  content.className = "msg-content";

  const bubble = document.createElement("div");
  bubble.className = "msg " + who;
  bubble.textContent = text;

  const time = document.createElement("span");
  time.className = "msg-time";
  time.textContent = formatTime(new Date());

  content.appendChild(bubble);
  content.appendChild(time);

  row.appendChild(avatar);
  row.appendChild(content);

  chat.appendChild(row);
  chat.scrollTop = chat.scrollHeight;
  return bubble;
}

function startNewChat() {
  if (button.disabled) return;
  sessionId = crypto.randomUUID();
  const rows = chat.querySelectorAll(".msg-row");
  rows.forEach((row) => row.remove());
  if (welcome) welcome.classList.remove("hidden");
  input.value = "";
  input.focus();
}

async function send() {
  if (button.disabled) return;
  const message = input.value.trim();
  if (!message) return;

  addMessage(message, "user");
  input.value = "";
  button.disabled = true;
  if (newChatButton) newChatButton.disabled = true;

  const reply = addMessage("", "bot");
  reply.appendChild(createTypingIndicator());
  chat.scrollTop = chat.scrollHeight;

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: message, session_id: sessionId })
    });
    if (!response.ok) throw new Error("Server error " + response.status);
    const data = await response.json();
    reply.textContent = data.answer;
  } catch (error) {
    reply.classList.add("error");
    reply.textContent = "Error: " + error.message;
  } finally {
    chat.scrollTop = chat.scrollHeight;
    button.disabled = false;
    if (newChatButton) newChatButton.disabled = false;
    input.focus();
  }
}

button.addEventListener("click", send);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) send();
});
if (newChatButton) {
  newChatButton.addEventListener("click", startNewChat);
}
