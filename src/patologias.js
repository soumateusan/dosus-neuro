/* Registro das patologias. Para incluir uma nova: crie a pasta com index.jsx exportando o módulo e adicione aqui. */
import { alzheimer } from "./alzheimer/index.jsx";
import { epilepsia } from "./epilepsia/index.jsx";
import { parkinson } from "./parkinson/index.jsx";
import { dislipidemia } from "./dislipidemia/index.jsx";
import { dor } from "./dor/index.jsx";
import { miastenia } from "./miastenia/index.jsx";
import { toxina } from "./toxina/index.jsx";
import { esclerose } from "./esclerose/index.jsx";

export const patologias = [
  alzheimer,
  epilepsia,
  parkinson,
  dislipidemia,
  dor,
  miastenia,
  toxina,
  esclerose,
];
export const ativas = patologias.filter((p) => p.ativo);
export const patologia = (id) => patologias.find((p) => p.id === id && p.ativo);
