export const SETTINGS_KEY = "fss-ai:settings:v1";

/** Script inline que aplica o tema salvo antes da página pintar (evita piscar). */
export const themeBootScript = `try{var s=JSON.parse(localStorage.getItem("${SETTINGS_KEY}")||"{}");document.documentElement.dataset.theme=s.theme||"white"}catch(e){}`;
