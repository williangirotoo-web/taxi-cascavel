/* =====================================================================
   CASCAVEL TAXI 24H — FONTE ÚNICA DE PREÇOS E REGRAS
   Valores em R$, POR VEÍCULO. null = "sob consulta" (vai para o WhatsApp).
   Categoria ausente no objeto de preços = "não faz".
   Base de partida (dez/2026) — os valores finais são ajustados no painel /admin/precos.
   Este arquivo roda SÓ no servidor (Worker). O navegador recebe uma cópia
   pela API /api/catalogo, mas o preço cobrado é sempre recalculado aqui.
   Idiomas: português, inglês e espanhol (Cascavel também recebe estrangeiros).
   ===================================================================== */

export const CONFIG = {
  whatsapp: "5545991185798",
  telegram: "+5545991185798",
  emailAvisos: "atendimento@g7.taxi.br",
  fuso: "-03:00", // Cascavel, PR (sem horário de verão)

  // antecedência mínima para reservar pelo site (horas)
  antecedenciaHoras: { comum: 1, exec: 3, suv: 3, sete: 5, luxo: 5, van: 5 },
  antecedenciaViagensHoras: 5,
  maxDiasFuturo: 400,

  cancelamento: { gratisAteHoras: 48, devolveDepoisPct: 50, naoComparecimentoPct: 0 },
  feriadoAcrescimoPct: 5,
  esperaAeroporto: { gratisMin: 60, valorHora: 80 }, // cobrado à parte, se passar
  cadeirinha: { valor: 50, naoDisponivel: ["comum"] },
  // cartão brasileiro (InfinitePay): a empresa assume a taxa até 3x, então o site anuncia "3x sem juros"
  parcelasSemJuros: 3,
  pet: { consulta: ["comum"] }, // nas demais categorias, sem custo (caixa para pet médio/pequeno)

  // pagamento na reserva: "total" = 100%, "sinal" = 50%, "escolha" = cliente escolhe
  pagamento: { comum: "total", exec: "escolha", suv: "escolha", sete: "total", luxo: "sinal", van: "sinal" },
  pagamentoViagens: "sinal",
  sinalPct: 50,
  paypalTaxaPct: 7,
  parcelasMax: 12,
};

const N = (pt, en, es) => ({ pt, en: en || pt, es: es || pt });
const P = (comum, exec, suv, sete, luxo, van = null) => ({ comum, exec, suv, sete, luxo, van });

// capacidade e bagagem por categoria. ref = modelos de referência (sujeitos à disponibilidade).
export const CATEGORIAS = {
  comum: { pax: 4, malas: 3, malasMao: 0, nome: N("Comum", "Standard", "Estándar"),
    desc: N("Carro simples, como um táxi, com ar-condicionado", "Simple car, like a taxi, with air conditioning", "Auto simple, como un taxi, con aire acondicionado"),
    benef: [N("Ar-condicionado", "Air conditioning", "Aire acondicionado"), N("Seguro incluso", "Insurance included", "Seguro incluido"), N("Modelos atuais", "Recent models", "Modelos actuales")],
    ref: "Spin Premier, Onix Plus, Virtus" },
  exec: { pax: 4, malas: 3, malasMao: 1, nome: N("Executivo", "Executive", "Ejecutivo"),
    desc: N("Sedã ou SUV médio, silencioso e confortável", "Quiet, comfortable mid-size sedan or SUV", "Sedán o SUV mediano, silencioso y cómodo"),
    benef: [N("Modelos 2027", "2027 models", "Modelos 2027"), N("Internet Starlink a bordo", "Starlink internet on board", "Internet Starlink a bordo"), N("Bancos de couro", "Leather seats", "Asientos de cuero"), N("Água mineral", "Bottled water", "Agua mineral"), N("Ar-condicionado", "Air conditioning", "Aire acondicionado"), N("Motorista de traje preto", "Driver in black suit", "Chofer de traje negro"), N("Nota fiscal", "Official receipt", "Factura")],
    ref: "Tiguan, Jetta, Corolla" },
  suv: { pax: 4, malas: 3, malasMao: 1, nome: N("Executivo SUV", "Executive SUV", "SUV Ejecutivo"),
    desc: N("SUV com mais espaço interno, teto alto e mais espaço para as pernas", "SUV with more room, high roof and extra legroom", "SUV con más espacio interior, techo alto y más lugar para las piernas"),
    destaque: N("Mais reservado", "Most booked", "El más reservado"),
    benef: [N("Modelos 2027", "2027 models", "Modelos 2027"), N("Internet Starlink a bordo", "Starlink internet on board", "Internet Starlink a bordo"), N("Bancos de couro", "Leather seats", "Asientos de cuero"), N("Água mineral", "Bottled water", "Agua mineral"), N("Ar-condicionado", "Air conditioning", "Aire acondicionado"), N("Motorista de traje preto", "Driver in black suit", "Chofer de traje negro"), N("Nota fiscal", "Official receipt", "Factura")],
    ref: "Jeep Commander, Compass, Corolla Cross, HR-V" },
  sete: { pax: 6, malas: 5, malasCheio: 3, paxFolga: 4, malasMao: 0, nome: N("7 Lugares", "7-Seater", "7 Plazas"),
    desc: N("Até 6 passageiros + motorista. Táxi ou carro particular, conforme a disponibilidade", "Up to 6 passengers + driver. Taxi or private car, depending on availability", "Hasta 6 pasajeros + chofer. Taxi o auto particular, según disponibilidad"),
    ref: "Spin 7 lugares, Tiguan Allspace" },
  luxo: { pax: 4, malas: 4, malasMao: 0, nome: N("Executivo Luxo", "Luxury", "Lujo"),
    desc: N("SUV premium de alto padrão. O preferido das noivas", "High-end premium SUV. A favorite for brides", "SUV premium de alta gama. El preferido de las novias"),
    benef: [N("Bancos de couro", "Leather seats", "Asientos de cuero"), N("Internet Starlink a bordo", "Starlink internet on board", "Internet Starlink a bordo"), N("Água mineral e petiscos", "Bottled water and snacks", "Agua mineral y snacks"), N("Ar-condicionado", "Air conditioning", "Aire acondicionado"), N("Motorista de traje preto", "Driver in black suit", "Chofer de traje negro"), N("Nota fiscal", "Official receipt", "Factura")],
    ref: "Commander, SW4, Trailblazer" },
  van: { pax: 15, malas: 15, malasMao: 0, nome: N("Van Executiva", "Executive Van", "Van Ejecutiva"),
    desc: N("Grupos maiores, todos juntos", "Larger groups, all together", "Grupos grandes, todos juntos"),
    ref: "Sprinter, Master, Ducato" },
};

// hora extra (passeios com espera e diária)
export const HORA_EXTRA = { comum: 80, exec: 120, suv: 140, sete: 150, luxo: 600, van: 400 };
// dia inteiro (diária): 10 horas e 200 km por dia; km excedente pelo valor por km da calculadora
export const DIARIA = { horas: 10, km: 200 };
// pacote de 5 horas = 10× o valor da hora; depois disso, cada hora extra no valor da hora
export const POR_HORA = { valor: { comum: 80, exec: 120, suv: 140, sete: 150, luxo: 600, van: 400 }, pacoteHoras: 5, pacoteMult: 10, minimoHoras: 5, maximoHoras: 12 };

/* ---------- Viagem sob medida: preço por km (calculadora) ----------
   Valor por km por categoria, com mínimo por viagem; km acima de 500 custam 20% a mais;
   máximo 1.000 km por trecho; ida e volta = 2 trechos (com até 5 h de espera no destino);
   uma das pontas precisa estar na região de Cascavel (raio de 70 km). */
export const POR_KM = {
  valorKm: { comum: 4.5, exec: 6, suv: 7, sete: 7.5, luxo: 20, van: 12 },
  minimo: { comum: 50, exec: 120, suv: 140, sete: 150, luxo: 500, van: 300 },
  acrescimoAcimaKm: 500, acrescimoPct: 20,
  maxKm: 1000, minKm: 0,
  idaVoltaEsperaHoras: 5,
  fronteiraPorTrecho: 0, // Cascavel não atravessa fronteira
  paisesAceitos: ["BRA"],
  // nome da chave mantido (regiaoFoz) por compatibilidade com rota.js — coordenadas de Cascavel
  regiaoFoz: { lat: -24.9578, lon: -53.4595, raioKm: 70 },
};

// preço fixo "a partir de" calculado pela tabela por km, com +20% acima de 500 km
const KM = (km) => {
  const f = (v) => Math.round(Math.min(km, 500) * v + Math.max(0, km - 500) * v * 1.2);
  const vk = POR_KM.valorKm;
  return { comum: f(vk.comum), exec: f(vk.exec), suv: f(vk.suv), sete: f(vk.sete), luxo: f(vk.luxo), van: f(vk.van) };
};

/* tipo: transfer (só ida) | viagem (outra cidade, só ida) | hora | diaria | km */
export const SERVICOS = [
  // ---------- Local em Cascavel ----------
  { id: "cac", top: 4, grupo: "aeroporto", tipo: "transfer", voo: true, sentido: true, foto: "taxi-cascavel",
    nome: N("Aeroporto Regional do Oeste (CAC) ⇄ Cascavel", "West Regional Airport (CAC) ⇄ Cascavel", "Aeropuerto Regional del Oeste (CAC) ⇄ Cascavel"),
    desc: N("Motorista aguardando no desembarque, com acompanhamento do voo. Transfer entre o Aeroporto Regional do Oeste e o seu endereço em Cascavel.", "Driver waiting at arrivals, with flight tracking. Transfer between the West Regional Airport and your address in Cascavel.", "Chofer esperando en arribos, con seguimiento del vuelo. Traslado entre el Aeropuerto Regional del Oeste y su dirección en Cascavel."),
    precos: P(80, 130, 150, 150, 500, 300) },
  { id: "rodoviaria", top: 2, grupo: "local", tipo: "transfer", foto: "taxi-cascavel",
    nome: N("Rodoviária de Cascavel ⇄ Cascavel", "Cascavel Bus Station ⇄ Cascavel", "Terminal de Ómnibus de Cascavel ⇄ Cascavel"),
    desc: N("Busca no Terminal Rodoviário Dra. Helenise Pereira Tolentino, com o motorista esperando na chegada do ônibus.", "Pick-up at the Dra. Helenise Pereira Tolentino Bus Terminal, with the driver waiting when your bus arrives.", "Recogida en la Terminal de Ómnibus Dra. Helenise Pereira Tolentino, con el chofer esperando la llegada del ómnibus."),
    precos: P(60, 120, 140, 150, 500, 300) },
  { id: "hospitais", top: 3, grupo: "local", tipo: "transfer", foto: "taxi-cascavel",
    nome: N("Táxi para hospitais em Cascavel", "Taxi to hospitals in Cascavel", "Taxi a hospitales en Cascavel"),
    desc: N("Transporte para o Hospital Universitário (HUOP), Hospital São Lucas e UOPECCAN, com pontualidade para consultas, exames e horário de alta.", "Transport to the University Hospital (HUOP), São Lucas Hospital and UOPECCAN, on time for appointments, exams and discharge.", "Transporte al Hospital Universitario (HUOP), Hospital São Lucas y UOPECCAN, puntual para consultas, exámenes y el alta."),
    precos: P(60, 120, 140, 150, 500, 300) },
  { id: "cidade", grupo: "local", tipo: "transfer", foto: "taxi-cascavel",
    nome: N("Corrida dentro de Cascavel", "Ride within Cascavel", "Viaje dentro de Cascavel"),
    desc: N("Deslocamento pela cidade: bairros, Shopping JL, Centro e região. Preço fechado por veículo.", "Getting around the city: neighborhoods, Shopping JL, downtown and region. Fixed price per vehicle.", "Desplazamiento por la ciudad: barrios, Shopping JL, centro y región. Precio cerrado por vehículo."),
    precos: P(50, 120, 140, 150, 500, 300) },

  // ---------- Transfer para aeroportos de outras cidades ----------
  { id: "aero-foz", grupo: "aeroporto", tipo: "viagem", voo: true, foto: "taxi-cascavel",
    nome: N("Cascavel → Aeroporto de Foz do Iguaçu (IGU)", "Cascavel → Foz do Iguaçu Airport (IGU)", "Cascavel → Aeropuerto de Foz do Iguaçu (IGU)"),
    desc: N("Viagem só de ida ao Aeroporto Internacional de Foz do Iguaçu, com pedágio e despesas do motorista inclusos.", "One-way trip to Foz do Iguaçu International Airport; tolls and driver expenses included.", "Viaje solo ida al Aeropuerto Internacional de Foz do Iguaçu; peajes y gastos del chofer incluidos."),
    precos: KM(145) },
  { id: "aero-cwb", grupo: "aeroporto", tipo: "viagem", voo: true, foto: "taxi-cascavel",
    nome: N("Cascavel → Aeroporto de Curitiba (Afonso Pena)", "Cascavel → Curitiba Airport (Afonso Pena)", "Cascavel → Aeropuerto de Curitiba (Afonso Pena)"),
    desc: N("Viagem só de ida ao Aeroporto Afonso Pena, em São José dos Pinhais, com pedágio e despesas inclusos.", "One-way trip to Afonso Pena Airport in São José dos Pinhais; tolls and expenses included.", "Viaje solo ida al Aeropuerto Afonso Pena, en São José dos Pinhais; peajes y gastos incluidos."),
    precos: KM(505) },
  { id: "aero-maringa", grupo: "aeroporto", tipo: "viagem", voo: true, foto: "taxi-cascavel",
    nome: N("Cascavel → Aeroporto de Maringá (SBMG)", "Cascavel → Maringá Airport (SBMG)", "Cascavel → Aeropuerto de Maringá (SBMG)"),
    desc: N("Viagem só de ida ao Aeroporto Regional de Maringá, com pedágio e despesas inclusos.", "One-way trip to Maringá Regional Airport; tolls and expenses included.", "Viaje solo ida al Aeropuerto Regional de Maringá; peajes y gastos incluidos."),
    precos: KM(290) },
  { id: "aero-londrina", grupo: "aeroporto", tipo: "viagem", voo: true, foto: "taxi-cascavel",
    nome: N("Cascavel → Aeroporto de Londrina (LDB)", "Cascavel → Londrina Airport (LDB)", "Cascavel → Aeropuerto de Londrina (LDB)"),
    desc: N("Viagem só de ida ao Aeroporto Governador José Richa, em Londrina, com pedágio e despesas inclusos.", "One-way trip to Governador José Richa Airport in Londrina; tolls and expenses included.", "Viaje solo ida al Aeropuerto Governador José Richa, en Londrina; peajes y gastos incluidos."),
    precos: KM(380) },

  // ---------- Motorista à disposição ----------
  { id: "por-hora", grupo: "motorista", tipo: "hora", foto: "taxi-cascavel",
    nome: N("Meio período com motorista (5 horas)", "Half day with driver (5 hours)", "Medio día con chofer (5 horas)"),
    desc: N("Motorista à sua disposição por até 5 horas; depois, cobrança por hora extra.", "Driver at your disposal for up to 5 hours; extra hours charged after that.", "Chofer a su disposición hasta 5 horas; después, se cobra la hora extra."),
    precos: POR_HORA.valor },
  { id: "diaria", grupo: "motorista", tipo: "diaria", foto: "taxi-cascavel",
    nome: N("Dia inteiro com motorista (10 h, 200 km)", "Full day with driver (10 h, 200 km)", "Día completo con chofer (10 h, 200 km)"),
    desc: N("10 horas e 200 km por dia, com combustível, pedágio e estacionamento inclusos.", "10 hours and 200 km per day, fuel, tolls and parking included.", "10 horas y 200 km por día, con combustible, peajes y estacionamiento incluidos."),
    precos: P(900, 1200, 1400, 1500, 6000, 3500) },
];

/* ---------- Viagens para outras cidades (só ida, pedágio incluso) ---------- */
const V = (id, cidade, km) => ({ id, grupo: "viagens", tipo: "viagem", foto: "taxi-cascavel",
  nome: N("Cascavel → " + cidade, "Cascavel → " + cidade, "Cascavel → " + cidade),
  desc: N("Viagem só de ida, com pedágio e despesas do motorista inclusos.", "One-way trip; tolls and driver expenses included.", "Viaje solo ida; peajes y gastos del chofer incluidos."),
  precos: KM(km) });

SERVICOS.push(
  V("toledo", "Toledo (PR)", 50),
  V("cafelandia", "Cafelândia (PR)", 45),
  V("corbelia", "Corbélia (PR)", 40),
  V("medianeira", "Medianeira (PR)", 90),
  V("marechal-rondon", "Marechal Cândido Rondon (PR)", 90),
  V("palotina", "Palotina (PR)", 100),
  V("foz", "Foz do Iguaçu (PR)", 140),
  V("guaira", "Guaíra (PR)", 140),
  V("campo-mourao", "Campo Mourão (PR)", 160),
  V("francisco-beltrao", "Francisco Beltrão (PR)", 180),
  V("umuarama", "Umuarama (PR)", 190),
  V("pato-branco", "Pato Branco (PR)", 200),
  V("guarapuava", "Guarapuava (PR)", 250),
  V("maringa", "Maringá (PR)", 290),
  V("londrina", "Londrina (PR)", 370),
  V("ponta-grossa", "Ponta Grossa (PR)", 420),
  V("curitiba", "Curitiba (PR)", 490),
);

/* ---------- Destinos turísticos e internacionais (saindo de Cascavel) ---------- */
SERVICOS.push(
  { id: "cataratas", grupo: "passeios", tipo: "viagem", foto: "taxi-cascavel",
    nome: N("Cascavel → Cataratas do Iguaçu (Foz)", "Cascavel → Iguaçu Falls (Foz)", "Cascavel → Cataratas del Iguazú (Foz)"),
    desc: N("Viagem às Cataratas do Iguaçu, lado brasileiro, em Foz do Iguaçu. Pedágio e despesas do motorista inclusos.", "Trip to the Brazilian side of the Iguaçu Falls in Foz do Iguaçu. Tolls and driver expenses included.", "Viaje a las Cataratas del Iguazú, lado brasileño, en Foz do Iguaçu. Peajes y gastos del chofer incluidos."),
    precos: KM(150) },
  { id: "cde", grupo: "passeios", tipo: "viagem", fronteira: true, paises: ["br", "py"], foto: "taxi-cascavel",
    nome: N("Cascavel → Ciudad del Este (Paraguai)", "Cascavel → Ciudad del Este (Paraguay)", "Cascavel → Ciudad del Este (Paraguay)"),
    desc: N("Viagem para compras em Ciudad del Este, pela Ponte da Amizade. Travessia de fronteira: leve RG emitido há menos de 10 anos ou passaporte.", "Shopping trip to Ciudad del Este across the Friendship Bridge. Border crossing: bring an ID issued within the last 10 years or a passport.", "Viaje de compras a Ciudad del Este por el Puente de la Amistad. Cruce de frontera: lleve DNI/RG emitido hace menos de 10 años o pasaporte."),
    precos: KM(145) },
  { id: "puerto-iguazu", grupo: "passeios", tipo: "viagem", fronteira: true, paises: ["br", "ar"], foto: "taxi-cascavel",
    nome: N("Cascavel → Puerto Iguazú (Argentina)", "Cascavel → Puerto Iguazú (Argentina)", "Cascavel → Puerto Iguazú (Argentina)"),
    desc: N("Viagem a Puerto Iguazú, na Argentina, com travessia de fronteira. Leve RG emitido há menos de 10 anos ou passaporte — a CNH não vale como documento na Argentina.", "Trip to Puerto Iguazú, Argentina, with border crossing. Bring an ID issued within the last 10 years or a passport — a driver's license is not valid ID in Argentina.", "Viaje a Puerto Iguazú, Argentina, con cruce de frontera. Lleve DNI/RG emitido hace menos de 10 años o pasaporte — la licencia de conducir no vale como documento en Argentina."),
    precos: KM(150) },
);

SERVICOS.push({ id: "km", grupo: "viagens", tipo: "km", oculto: true, foto: "taxi-cascavel",
  nome: N("Viagem sob medida", "Custom trip", "Viaje a medida"),
  desc: N("Digite a origem e o destino: o preço fechado aparece na hora.", "Enter pickup and destination: the fixed price shows up instantly.", "Ingrese origen y destino: el precio cerrado aparece al instante."),
  precos: { ...POR_KM.valorKm } });

/* Países (filtro de reservas) — Cascavel é base no Brasil; alguns destinos cruzam fronteira */
for (const s of SERVICOS) if (!s.paises) s.paises = ["br"];

/* preço de vitrine do combo = soma dos serviços que ele junta */
export function precosCombo() {
  for (const s of SERVICOS) if (s.tipo === "combo") {
    const partes = s.combo.map((id) => SERVICOS.find((x) => x.id === id));
    const p = {};
    for (const cat of Object.keys(partes[0].precos)) if (partes.every((x) => x.precos[cat] != null)) p[cat] = partes.reduce((t, x) => t + x.precos[cat], 0);
    s.precos = p;
  }
}
precosCombo();

/* Páginas de detalhe por serviço — serão ligadas na Fase 2 (branding/conteúdo) */
const PAGINAS = {};
for (const s of SERVICOS) if (PAGINAS[s.id]) s.pagina = PAGINAS[s.id];

/* Só pelo WhatsApp (sem preço no site) */
export const CONSULTA = [
  { id: "van-grupos", nome: N("Van executiva para grupos", "Executive van for groups", "Van ejecutiva para grupos") },
  { id: "fretamento", nome: N("Fretamento e eventos", "Charter and events", "Fletamento y eventos") },
];

/* ---------- Datas especiais (+5%) ---------- */
function pascoa(ano) { // algoritmo de Meeus/Jones/Butcher
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4,
    f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(ano, mes - 1, dia);
}
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const DIA = 864e5;
export function datasEspeciais(ano) {
  const fixas = ["01-01", "04-21", "05-01", "06-12", "09-07", "10-12", "11-02", "11-15", "11-20", "12-24", "12-25", "12-31"]
    .map((md) => ano + "-" + md);
  const p = pascoa(ano), moveis = [];
  for (let k = -50; k <= -47; k++) moveis.push(iso(p + k * DIA)); // Carnaval (sábado a terça)
  for (let k = -3; k <= 0; k++) moveis.push(iso(p + k * DIA));    // Semana Santa (quinta a domingo de Páscoa)
  return [...new Set([...fixas, ...moveis])].sort();
}

/* malas grandes que cabem com folga num carro da categoria, para esse número de passageiros */
export function malasRef(cat, pax) {
  const C = CATEGORIAS[cat]; if (!C) return 0;
  return C.malasCheio != null && pax > (C.paxFolga || 0) ? C.malasCheio : C.malas;
}
