// On-page voice demo. The SDK (1.3 MB) loads only when someone presses Start.
(function () {
  var root = document.getElementById("talk");
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var call = null, timer = 0, frame = 0, busy = false, sdk = null;
  var start = $(".t-start"), end = $(".t-end"), status = $(".t-status"), lines = $(".t-lines"), bars = root.querySelectorAll(".t-bars i");

  function state(s, text) { root.dataset.state = s; status.textContent = text; }
  function load() {
    if (window.ElevenLabsClient) return Promise.resolve();
    return sdk || (sdk = new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = "/talk-sdk.js"; s.onload = ok;
      s.onerror = function () { sdk = null; s.remove(); no(new Error("load")); };
      document.head.appendChild(s);
    }));
  }
  function say(who, text) {
    if (!text) return;
    var p = document.createElement("p"), b = document.createElement("b");
    b.textContent = who === "user" ? "You" : "Receptionist";
    p.appendChild(b); p.appendChild(document.createTextNode(text.replace(/\[[^\]]*\]\s*/g, "")));
    lines.appendChild(p); lines.scrollTop = lines.scrollHeight;
  }
  function meter() {
    var v = call && call.getOutputVolume ? Math.min(1, call.getOutputVolume() * 2) : 0;
    bars.forEach(function (b, i) { b.style.transform = "scaleY(" + (0.15 + v * (0.4 + 0.6 * Math.abs(Math.sin(i * 1.7 + Date.now() / 160)))) + ")"; });
    frame = requestAnimationFrame(meter);
  }
  function stop(text) {
    clearInterval(timer); cancelAnimationFrame(frame); call = null; busy = false;
    bars.forEach(function (b) { b.style.transform = ""; });
    root.querySelectorAll("input").forEach(function (r) { r.disabled = false; });
    state("done", text); start.textContent = "Call again"; start.focus();
  }
  function clock() {
    var t0 = Date.now();
    timer = setInterval(function () {
      var s = Math.floor((Date.now() - t0) / 1000);
      $(".t-time").textContent = Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2);
    }, 500);
  }
  start.addEventListener("click", async function () {
    if (busy) return;
    busy = true; lines.textContent = ""; $(".t-time").textContent = "0:00";
    var agent = root.dataset.agent || root.querySelector("input:checked").value, failed = false;
    root.querySelectorAll("input").forEach(function (r) { r.disabled = true; });
    state("calling", "Calling…");
    try {
      await load();
      var mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      mic.getTracks().forEach(function (t) { t.stop(); });
      call = await window.ElevenLabsClient.Conversation.startSession({
        agentId: agent, connectionType: "webrtc",
        onMessage: function (m) { say(m.source || m.role, m.message); },
        onModeChange: function (m) { if (call) status.textContent = m.mode === "speaking" ? "Talking" : "Listening"; },
        onDisconnect: function () { if (busy && !failed) stop("Call ended"); },
        onError: function () { if (call) status.textContent = "The line dropped out for a second"; }
      });
      state("live", "Connected"); clock(); meter(); end.focus();
    } catch (e) {
      failed = true;
      stop(e && e.name === "NotAllowedError" ? "Your microphone is blocked. Allow it for this site, then call again." : "That call didn’t connect. Try again, or ring Rob on 0450 316 345.");
    }
  });
  end.addEventListener("click", function () { if (call) call.endSession(); });
})();
