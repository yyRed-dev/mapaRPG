// Posições em pixels da imagem original do mapa (3040 x 2136).
// tam: "p" pequena (peão) | "m" média (torre) | "g" grande vermelha (viking).
// esc: ajuste fino de tamanho (opcional).  Peça sem "nome" não mostra placa.
const PECAS = [
  { nome: "Verbobonc",   x: 1210, y: 1044, tam: "p" },
  { nome: "Highfolk",    x: 980,  y: 810,  tam: "p" },
  { nome: "Irongate",    x: 1854, y: 1496, tam: "p" },
  { nome: "Dyvers",      x: 1340, y: 1000, tam: "p" },
  { nome: "Black Manor", x: 1405, y: 1016, tam: "p" },

  { nome: "Rel Astra",   x: 2595, y: 1338, tam: "g" },
  { nome: "Iuz",         x: 1320, y: 495,  tam: "g" },

  { nome: "Celene",      x: 1256, y: 1218, tam: "p" },
  { nome: "Duchy of Tenh", x: 1796, y: 553, tam: "p" },
  { nome: "Duchy of Tenh", x: 1874, y: 522, tam: "p" },

  // Peças maiores em pontos afastados
  { nome: "Sultanate of Zeif",     x: 330,  y: 655,  tam: "m" },
  { nome: "Hold of Stonefist",     x: 2010, y: 235,  tam: "m" },
  { nome: "Hold of the Sea Princes", x: 985, y: 1625, tam: "m" },
  { nome: "Ratik",                 x: 2320, y: 665,  tam: "m" },

  // Acampamentos nas Dry Steppes
  ...acampamento(205, 1385, [["m",0,0],["p",-48,20],["p",46,14],["p",8,44]]),  // Norte
  ...acampamento(345, 1525, [["m",0,0],["p",-44,26],["p",40,30]]),  // Lago
  ...acampamento(135, 1575, [["m",0,0],["m",56,22],["p",-30,38],["p",22,52],["p",84,60]]),  // Sul

  // Outros acampamentos
  ...acampamento(2095, 930, [["m",0,0],["p",-46,20],["p",48,16],["p",4,42]]),  // Flinty Hills
  ...acampamento(2325, 1935, [["m",0,0],["p",-40,24],["p",42,22],["p",4,44]]),  // Hepmonaland
];

function acampamento(x, y, lista) {
  return lista.map(([tam, dx, dy]) => ({ x: x + dx, y: y + dy, tam, esc: 0.8 }));
}
