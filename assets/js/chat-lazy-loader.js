(function () {
  var iframe = document.getElementById("chat-embed-iframe");
  if (!iframe || !iframe.dataset.src) return;

  var launcher = document.createElement("button");
  launcher.type = "button";
  launcher.className = "chat-lazy-launcher";
  launcher.setAttribute("aria-label", "Open chat with Kinetix Revenue");
  launcher.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 5h16v12H9l-5 4V5Z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg><span>Chat</span>';

  var style = document.createElement("style");
  style.textContent = ".chat-lazy-launcher{position:fixed;right:20px;bottom:20px;z-index:10000;width:80px;height:80px;border:0;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:#eeff04;color:#020503;font-family:inherit;font-size:12px;font-weight:600;line-height:1.2;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.24)}.chat-lazy-launcher svg{width:28px;height:28px}.chat-lazy-launcher:focus-visible{outline:3px solid #fff;outline-offset:3px}";
  document.head.appendChild(style);
  document.body.appendChild(launcher);

  iframe.style.display = "none";
  iframe.setAttribute("aria-hidden", "true");

  launcher.addEventListener("click", function () {
    iframe.style.display = "block";
    iframe.style.width = "380px";
    iframe.style.height = "600px";
    iframe.classList.remove("collapsed");
    iframe.removeAttribute("aria-hidden");
    iframe.src = iframe.dataset.src;
    launcher.remove();
  });

  window.addEventListener("message", function (event) {
    if (event.origin !== "https://ai-chatbot-builder.vercel.app") return;
    if (event.data && event.data.type === "chat-expanded") {
      iframe.style.width = "380px";
      iframe.style.height = "600px";
      iframe.classList.remove("collapsed");
    }
    if (event.data && event.data.type === "chat-collapsed") {
      iframe.style.width = "80px";
      iframe.style.height = "80px";
      iframe.classList.add("collapsed");
    }
  });
})();
