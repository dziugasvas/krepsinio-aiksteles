piestiNavigacija("rungtynes");

const rungtyniuId = gautiParametra("id");
let kiekDalyvaus = 1;
let keiciamasKiekis = null;

piestiPuslapi();

if (gautiParametra("naujos")) {
  rodytiPranesima("✓ Rungtynės sukurtos! Jos jau matomos kitiems žaidėjams.", { trukme: 5000 });
}

function piestiPuslapi() {
  const r = gautiRungtynes(rungtyniuId);
  const turinys = document.getElementById("rungtyniu-turinys");

  if (!r) {
    turinys.innerHTML = `
      <div class="tuscia">
        <div class="ikona">🤷</div>
        <p>Tokių rungtynių neradome.</p>
        <p style="margin-top: 12px"><a class="mygtukas" href="index.html">Grįžti į sąrašą</a></p>
      </div>`;
    return;
  }

  const a = r.aikstele;
  const procentai = Math.round((r.uzimta / r.vietu) * 100);
  const organizatorius = r.organizatorius === "jus" ? { vardas: `${r.organizatoriusVardas} (jūs)` } : gautiZaideja(r.organizatorius);

  turinys.innerHTML = `
    ${miniatiuraHtml(a, "virselis")}
    <div class="rungtyniu-antraste ${r.vyksta ? "vyksta" : ""}">${r.vyksta ? "● Vyksta dabar" : formatuotiLaika(r.pradzia).replace(" ", " · ")}</div>
    <a class="aiksteles-nuoroda" href="aikstele.html?id=${a.id}">${a.pavadinimas} <span aria-hidden="true">›</span></a>

    <div class="info-eilutes">
      <div class="info-eilute"><span class="ikona">${svg("vieta")}</span>
        <span>${a.adresas}, ${MIESTAI[a.miestas].pavadinimas}<br><span class="blankus">${formatuotiAtstuma(r.atstumas)} · ${laikasPesciomis(r.atstumas)}</span></span>
      </div>
      <div class="info-eilute"><span class="ikona">${svg("laikas")}</span>
        <span>${formatuotiLaika(r.pradzia)}–${pabaigosLaikas(r)} · ${r.trukmeMin} min.${r.vyksta ? `<br><strong class="liko-laiko">${pirmaDidzioji(likoLaikoTekstas(r))}</strong>` : ""}</span>
      </div>
      <div class="info-eilute"><span class="ikona">${svg("sluoksniai")}</span>
        <span>Danga: ${a.danga.toLowerCase()} · būklė: ${a.bukle.toLowerCase()}${a.apsvietimas ? " · apšviesta" : ""}</span>
      </div>
      <div class="info-eilute"><span class="ikona">${svg("asmuo")}</span>
        <span>Organizatorius: ${organizatorius.vardas}</span>
      </div>
    </div>

    <div>
      <span class="zyma oranzine">Lygis: ${LYGIAI[r.lygis]}</span>
      ${r.zymos.map((z) => `<span class="zyma">${z}</span>`).join("")}
    </div>
    <p class="aprasymas">„${r.aprasymas}“</p>

    <div class="uzpildymas">
      <div class="juosta"><span style="width: ${procentai}%"></span></div>
      <div class="tekstas">
        <span>${r.uzimta} / ${r.vietu} žaidėjų</span>
        ${r.laisvu > 0 ? `<span class="truksta">Trūksta ${r.laisvu}</span>` : `<span>Pilna</span>`}
      </div>
    </div>

    <h2 class="skyriaus-pavadinimas">Dalyviai (${r.uzimta})</h2>
    ${r.pasibaigusi && r.manoKiekis > 0 ? `<p class="blankus vertinimo-pastaba">Rungtynės baigėsi – įvertinkite kitus žaidėjus. Vertinimai ir atvykimas lemia žaidėjų reitingą ir patikimumą.</p>` : ""}
    <div class="kortele">${dalyviuSarasas(r)}</div>

    ${pokalbioHtml(r)}

    <div class="veiksmai">${veiksmuSritis(r)}</div>`;
}

function dalyviuSarasas(r) {
  let html = "";
  const naudotojas = gautiNaudotoja();

  if (r.manoKiekis > 0 && naudotojas) {
    html += dalyvisHtml(naudotojas.vardas.charAt(0), `${naudotojas.vardas} (jūs)`, `Lygis: ${LYGIAI[naudotojas.lygis]}`, true);
    for (let i = 1; i < r.manoKiekis; i++) {
      html += dalyvisHtml("+", `${naudotojas.vardas} +${i}`, "Registruota per jūsų paskyrą", true);
    }
  }

  for (const id of r.dalyviai) {
    const z = gautiZaideja(id);
    const vertinimas = r.pasibaigusi && r.manoKiekis > 0 ? zvaigzduVertinimas(z) + neatvykoMygtukas(z) : "";
    html += dalyvisHtml(
      z.vardas.charAt(0),
      z.vardas,
      `${z.amzius} m. · ${LYGIAI[z.lygis]} · ${z.pozicija}<div class="dalyvio-zymos">${reitingoZyma(z)}${patikimumoZyma(z)}</div>${vertinimas}`,
      false
    );
  }
  return html;
}

const ZAIDEJU_VERTINIMU_RAKTAS = "krepsinisVisurZaidejuVertinimai";

function gautiZaidejuVertinimus() {
  try {
    return JSON.parse(localStorage.getItem(ZAIDEJU_VERTINIMU_RAKTAS)) || {};
  } catch (klaida) {
    return {};
  }
}

function arNeatvyko(z) {
  return (gautiNeatvykusius()[rungtyniuId] || []).includes(z.id);
}

function neatvykoMygtukas(z) {
  return arNeatvyko(z)
    ? `<div class="neatvyko-busena">✗ Pažymėjote, kad neatvyko <button onclick="pazymetiNeatvykima('${z.id}')">Atšaukti</button></div>`
    : `<button class="neatvyko-mygtukas" onclick="pazymetiNeatvykima('${z.id}')">Neatvyko</button>`;
}

function pazymetiNeatvykima(zaidejoId) {
  const pazymeta = perjungtiNeatvykima(rungtyniuId, zaidejoId);
  piestiPuslapi();
  rodytiPranesima(
    pazymeta
      ? `Pažymėta: ${gautiZaideja(zaidejoId).vardas} neatvyko. Praleidimas įskaitomas, kai tai patvirtina keli dalyviai.`
      : "Žyma „Neatvyko“ pašalinta"
  );
}

function zvaigzduVertinimas(z) {
  if (arNeatvyko(z)) return "";
  const mano = (gautiZaidejuVertinimus()[rungtyniuId] || {})[z.id] || 0;
  return `
    <div class="zaidejo-vertinimas" role="group" aria-label="Įvertinkite žaidėją ${z.vardas}">
      ${[1, 2, 3, 4, 5]
        .map((n) => `<button class="${n <= mano ? "uzpildyta" : ""}" onclick="ivertintiZaideja('${z.id}', ${n})" aria-label="${n} iš 5">★</button>`)
        .join("")}
    </div>`;
}

function ivertintiZaideja(zaidejoId, n) {
  const visi = gautiZaidejuVertinimus();
  visi[rungtyniuId] = visi[rungtyniuId] || {};
  visi[rungtyniuId][zaidejoId] = n;
  try {
    localStorage.setItem(ZAIDEJU_VERTINIMU_RAKTAS, JSON.stringify(visi));
  } catch (klaida) {}
  piestiPuslapi();
  rodytiPranesima(`✓ ${gautiZaideja(zaidejoId).vardas} įvertintas: ${n} iš 5`);
}

function dalyvisHtml(raide, vardas, detales, jus) {
  return `
    <div class="dalyvis ${jus ? "jus" : ""}">
      <div class="avataras">${raide}</div>
      <div><div class="vardas">${vardas}</div><div class="detales">${detales}</div></div>
    </div>`;
}

function veiksmuSritis(r) {
  if (r.pasibaigusi) {
    return `<button class="mygtukas antrinis platus" disabled>Rungtynės jau pasibaigė</button>`;
  }

  if (r.organizatorius === "jus") {
    return `
      <div class="dalyvaujate-blokas">
        <div class="dalyvaujate">✓ Jūs organizuojate šias rungtynes</div>
        <button class="mygtukas pavojingas platus" onclick="atsauktiRungtynes()">Atšaukti rungtynes</button>
      </div>`;
  }

  if (r.manoKiekis > 0) {
    if (keiciamasKiekis !== null) return kiekioKeitimoForma(r);
    const kiti = r.manoKiekis > 1 ? ` (Aš + ${r.manoKiekis - 1})` : "";
    const galimaKeisti = r.laisvu > 0 || r.manoKiekis > 1;
    return `
      <div class="dalyvaujate-blokas">
        <div class="dalyvaujate">✓ Jūs dalyvaujate${kiti}</div>
        ${galimaKeisti ? `<button class="mygtukas antrinis platus" onclick="pradetiKiekioKeitima()">Keisti dalyvių skaičių</button>` : ""}
        <button class="mygtukas pavojingas platus" onclick="atsaukti()">Atšaukti dalyvavimą</button>
        <p class="atsaukimo-taisykle">${
          r.vyksta || r.pradzia - Date.now() < 60 * 60000
            ? "⚠ Iki pradžios liko mažiau nei 1 val. – atšaukus dabar, sumažės jūsų patikimumas."
            : "Nemokamai atšaukti galima iki 1 val. prieš pradžią."
        }</p>
      </div>`;
  }

  if (r.laisvu === 0) {
    return `<button class="mygtukas antrinis platus" disabled>Vietų nebėra</button>`;
  }

  if (kiekDalyvaus > r.laisvu) kiekDalyvaus = r.laisvu;
  const sutampa = manoSutampanciosRungtynes(r);
  return `
    ${sutampa.length ? sutampanciuIspejimas(sutampa[0]) : ""}
    <div class="pasirinkimo-etikete">Kas dalyvaus? <span class="blankus">(laisvų vietų: ${r.laisvu})</span></div>
    ${skaiciuokleHtml(kiekDalyvaus, r.laisvu, "keistiKieki")}
    <button class="mygtukas platus" onclick="prisijungtiPrieRungtyniu()">
      ${sutampa.length ? "Vis tiek prisijungti" : "Prisijungti"}${kiekDalyvaus > 1 ? ` (${zaidejuTekstas(kiekDalyvaus)})` : ""}
    </button>`;
}

function dalyviuTekstas(kiekis) {
  return kiekis === 1 ? "Tik aš" : `Aš + ${kiekis - 1}`;
}

function skaiciuokleHtml(kiekis, daugiausia, funkcija) {
  return `
    <div class="skaiciuokle">
      <button onclick="${funkcija}(-1)" ${kiekis <= 1 ? "disabled" : ""} aria-label="Vienu draugu mažiau">−</button>
      <div class="skaiciuokles-reiksme">
        <strong>${dalyviuTekstas(kiekis)}</strong>
        <span class="blankus">${kiekis === 1 ? "Su draugais? Spauskite „+“" : `${zaidejuTekstas(kiekis)} iš viso`}</span>
      </div>
      <button onclick="${funkcija}(1)" ${kiekis >= daugiausia ? "disabled" : ""} aria-label="Pridėti draugą">+</button>
    </div>`;
}

function sutampanciuIspejimas(k) {
  return `
    <div class="ispejimas" role="alert">
      <strong>Tuo metu jau dalyvaujate kitose rungtynėse</strong>
      <span>${k.aikstele.pavadinimas} · ${formatuotiLaika(k.pradzia)}–${pabaigosLaikas(k)}</span>
      <a href="rungtynes.html?id=${k.id}">Peržiūrėti tas rungtynes ›</a>
    </div>`;
}

function kiekioKeitimoForma(r) {
  const daugiausia = r.laisvu + r.manoKiekis;
  const pasikeite = keiciamasKiekis !== r.manoKiekis;
  return `
    <div class="pasirinkimo-etikete">Keisti dalyvių skaičių <span class="blankus">(dabar: ${dalyviuTekstas(r.manoKiekis)}, laisvų vietų: ${r.laisvu})</span></div>
    ${skaiciuokleHtml(keiciamasKiekis, daugiausia, "keistiKeiciamaKieki")}
    <div class="kiekio-keitimo-mygtukai">
      <button class="mygtukas antrinis" onclick="atsauktiKiekioKeitima()">Atšaukti</button>
      <button class="mygtukas" onclick="issaugotiKieki()" ${pasikeite ? "" : "disabled"}>Išsaugoti${pasikeite ? ` (${zaidejuTekstas(keiciamasKiekis)})` : ""}</button>
    </div>
    <p class="atsaukimo-taisykle">Pakeitus draugų skaičių, jūsų patikimumas nesikeičia – jūs vis tiek dalyvaujate.</p>`;
}

function pradetiKiekioKeitima() {
  keiciamasKiekis = gautiRungtynes(rungtyniuId).manoKiekis;
  piestiPuslapi();
}

function keistiKeiciamaKieki(pokytis) {
  const r = gautiRungtynes(rungtyniuId);
  keiciamasKiekis = Math.min(r.laisvu + r.manoKiekis, Math.max(1, keiciamasKiekis + pokytis));
  piestiPuslapi();
}

function atsauktiKiekioKeitima() {
  keiciamasKiekis = null;
  piestiPuslapi();
}

function issaugotiKieki() {
  const buvo = kiekRegistruota(rungtyniuId) || gautiRungtynes(rungtyniuId).manoKiekis;
  const bus = keiciamasKiekis;
  registruotisRungtynems(rungtyniuId, bus);
  keiciamasKiekis = null;
  piestiPuslapi();
  rodytiPranesima(`✓ Dalyvių skaičius pakeistas: ${dalyviuTekstas(buvo)} → ${dalyviuTekstas(bus)}`, {
    mygtukas: "Grąžinti",
    veiksmas: () => {
      registruotisRungtynems(rungtyniuId, buvo);
      piestiPuslapi();
      rodytiPranesima(`✓ Grąžinta: ${dalyviuTekstas(buvo)}`);
    },
    trukme: 6000,
  });
}

function keistiKieki(pokytis) {
  const r = gautiRungtynes(rungtyniuId);
  kiekDalyvaus = Math.min(r.laisvu, Math.max(1, kiekDalyvaus + pokytis));
  piestiPuslapi();
}

function prisijungtiPrieRungtyniu() {
  if (!gautiNaudotoja()) {
    const atgal = encodeURIComponent(`rungtynes.html?id=${rungtyniuId}`);
    rodytiPranesima("Norėdami dalyvauti, prisijunkite", {
      mygtukas: "Prisijungti",
      veiksmas: () => (window.location.href = `prisijungimas.html?atgal=${atgal}`),
    });
    return;
  }

  registruotisRungtynems(rungtyniuId, kiekDalyvaus);
  const zaideju = zaidejuTekstas(kiekDalyvaus);
  kiekDalyvaus = 1;
  piestiPuslapi();
  rodytiPranesima(`✓ Prisijungėte: ${zaideju}. Priminimą gausite 1 val. prieš rungtynes.`, { trukme: 5000 });
}

function atsaukti() {
  const r = gautiRungtynes(rungtyniuId);
  const velyvas = r.vyksta || r.pradzia - Date.now() < 60 * 60000;
  if (velyvas && !confirm("Iki rungtynių pradžios liko mažiau nei 1 val. Atšaukus dabar, tai bus įskaičiuota kaip praleidimas ir sumažins jūsų patikimumą. Vis tiek atšaukti?")) return;
  const buvo = kiekRegistruota(rungtyniuId);
  atsauktiDalyvavima(rungtyniuId);
  if (velyvas) pridetiVelyvaAtsaukima(rungtyniuId);
  piestiPuslapi();
  rodytiPranesima(velyvas ? "Dalyvavimas atšauktas. Vėlyvas atšaukimas sumažino jūsų patikimumą." : "Dalyvavimas atšauktas", {
    mygtukas: "Grąžinti",
    veiksmas: () => {
      pasalintiVelyvaAtsaukima(rungtyniuId);
      registruotisRungtynems(rungtyniuId, buvo);
      piestiPuslapi();
      rodytiPranesima("✓ Dalyvavimas grąžintas");
    },
    trukme: 6000,
  });
}

function atsauktiRungtynes() {
  if (!confirm("Atšaukti šias rungtynes? Visi dalyviai bus informuoti.")) return;
  istrintiSukurtasRungtynes(rungtyniuId);
  window.location.href = "index.html";
}
