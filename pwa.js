const installAppButton = document.getElementById("installAppButton");
let pendingInstallPrompt = null;

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  pendingInstallPrompt = event;
  installAppButton.hidden = false;
});

installAppButton.addEventListener("click", async () => {
  if (!pendingInstallPrompt) return;
  try {
    await pendingInstallPrompt.prompt();
    await pendingInstallPrompt.userChoice;
  } catch (error) {
    console.error("The Nexus Labs install prompt could not be opened.", error);
  } finally {
    pendingInstallPrompt = null;
    installAppButton.hidden = true;
  }
});

window.addEventListener("appinstalled", () => {
  pendingInstallPrompt = null;
  installAppButton.hidden = true;
});

if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js")
    .catch(error => console.error("Nexus Labs offline support could not start.", error));
}
