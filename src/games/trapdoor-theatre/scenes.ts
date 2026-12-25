/** All the scenes, in playing order: twelve acts of nine. */
import { ACT_01 } from './acts/act-01';
import { ACT_02 } from './acts/act-02';
import { ACT_03 } from './acts/act-03';
import { ACT_04 } from './acts/act-04';
import { ACT_05 } from './acts/act-05';
import { ACT_06 } from './acts/act-06';
import { ACT_07 } from './acts/act-07';
import { ACT_08 } from './acts/act-08';
import { ACT_09 } from './acts/act-09';
import { ACT_10 } from './acts/act-10';
import { ACT_11 } from './acts/act-11';
import { ACT_12 } from './acts/act-12';
import type { Pair, Scene } from './stagecraft';

export const ACTS: readonly { name: Pair; about: Pair; scenes: readonly Scene[] }[] = [
  {
    name: ['Loose Boards', 'Tablas sueltas'],
    about: ['The floor has opinions.', 'El suelo tiene opiniones.'],
    scenes: ACT_01,
  },
  {
    name: ['The Restless Bell', 'La campana inquieta'],
    about: ['It rings. When it wants to.', 'Suena. Cuando quiere.'],
    scenes: ACT_02,
  },
  {
    name: ['Pins and Needles', 'Agujas y alfileres'],
    about: ['Costume department. Watch your feet.', 'Vestuario. Mira dónde pisas.'],
    scenes: ACT_03,
  },
  {
    name: ['Flying Scenery', 'Decorados volantes'],
    about: ['The set is changed during the show.', 'El decorado cambia en plena función.'],
    scenes: ACT_04,
  },
  {
    name: ['Sandbags', 'Sacos de arena'],
    about: ['What hangs must fall.', 'Lo que cuelga acaba cayendo.'],
    scenes: ACT_05,
  },
  {
    name: ['The Trampoline Act', 'El número de las camas elásticas'],
    about: ['Up is the easy part.', 'Subir es lo fácil.'],
    scenes: ACT_06,
  },
  {
    name: ['Upside-Down Matinee', 'Matiné del revés'],
    about: ['The ceiling is a floor with ambition.', 'El techo es un suelo con ambición.'],
    scenes: ACT_07,
  },
  {
    name: ['The Wrong Script', 'El guion equivocado'],
    about: ['Your legs were given other lines.', 'Tus patas tienen otro texto.'],
    scenes: ACT_08,
  },
  {
    name: ['Wind Machine', 'Máquina de viento'],
    about: ['Special effects, turned up too far.', 'Efectos especiales, pasados de rosca.'],
    scenes: ACT_09,
  },
  {
    name: ['Lights Out', 'Apagón'],
    about: ['Paint, glass and very little light.', 'Pintura, cristal y muy poca luz.'],
    scenes: ACT_10,
  },
  {
    name: ['The Understudy', 'El suplente'],
    about: ['Someone has been learning your part.', 'Alguien se ha aprendido tu papel.'],
    scenes: ACT_11,
  },
  {
    name: ['Grand Finale', 'Gran final'],
    about: ['Everything the stagehand has left.', 'Todo lo que le queda al tramoyista.'],
    scenes: ACT_12,
  },
];

export const SCENES: readonly Scene[] = ACTS.flatMap((a) => a.scenes);
