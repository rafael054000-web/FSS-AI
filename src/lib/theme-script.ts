// v2: novos padrões (tema do sistema + idioma automático) valem para todo mundo
export const SETTINGS_KEY = "fss-ai:settings:v2";

/** Script inline que aplica o tema antes da página pintar (evita piscar). */
export const themeBootScript = `try{var s=JSON.parse(localStorage.getItem("${SETTINGS_KEY}")||"{}"),t=s.theme;if(t!=="green"&&t!=="black"&&t!=="white")t=matchMedia("(prefers-color-scheme: dark)").matches?"black":"white";document.documentElement.dataset.theme=t}catch(e){}`;
