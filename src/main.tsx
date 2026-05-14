/**
 * Ponto de entrada da aplicação Cofre.
 *
 * Monta o componente raiz <App /> dentro do elemento #root do index.html
 * usando a API moderna createRoot do React 19, e importa a folha de estilos
 * global (Tailwind v4 + tema escuro).
 */
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
