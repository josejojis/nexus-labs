import "../auth-config.js";
import { createApp } from "vue";
import App from "./App.vue";
import "./styles.css";
import "./views.css";

createApp(App).mount("#app");

if (!import.meta.env.DEV && "serviceWorker" in navigator && window.isSecureContext) {
  navigator.serviceWorker.register("./sw.js")
    .catch(error => console.error("Jose Tech offline support could not start.", error));
}
