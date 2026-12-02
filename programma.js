const URL_EVENTI_CSV =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQEqdV8_sSzv6TRxEzs-3lladeqY9SMxiaqApCBk20dA4Zya4xIFoN5v8DdEDNJp4ZOF2nbvO_iHLSs/pub?gid=948179283&single=true&output=csv";

const URL_SEDI_CSV =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQEqdV8_sSzv6TRxEzs-3lladeqY9SMxiaqApCBk20dA4Zya4xIFoN5v8DdEDNJp4ZOF2nbvO_iHLSs/pub?gid=1379537773&single=true&output=csv";

const griglia = document.querySelector("#event-grid");

function mostraMessaggio(testo) {
  griglia.replaceChildren();

  const messaggio = document.createElement("p");
  messaggio.textContent = testo;
  griglia.append(messaggio);
}

function leggiCsv(indirizzo) {
  return new Promise((resolve, reject) => {
    Papa.parse(indirizzo, {
      download: true,
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,

      complete(risultato) {
        if (risultato.errors.length > 0) {
          reject(new Error("Il CSV contiene dati non leggibili."));
          return;
        }

        resolve(risultato.data);
      },

      error(errore) {
        reject(errore);
      }
    });
  });
}

async function caricaProgramma() {
  try {
    if (typeof Papa === "undefined") {
      throw new Error("La libreria Papa Parse non è stata caricata.");
    }

    const [eventi, sedi] = await Promise.all([
      leggiCsv(URL_EVENTI_CSV),
      leggiCsv(URL_SEDI_CSV)
    ]);

    if (!Array.isArray(eventi) || !Array.isArray(sedi)) {
      throw new Error("I dati CSV non hanno il formato previsto.");
    }

    if (eventi.length === 0) {
      mostraMessaggio("Al momento non ci sono eventi in programma.");
      return;
    }

    const sediPerId = new Map(
      sedi.map((sede) => [String(sede.id).trim(), sede])
    );

    griglia.replaceChildren();

    eventi.forEach((evento) => {
      const scheda = document.createElement("article");
      scheda.className = "event-card";

      const immagine = document.createElement("img");
      immagine.src = evento.immagine;
      immagine.alt = evento.immagine_alt;
      immagine.width = 900;
      immagine.height = 600;

      const corpo = document.createElement("div");
      corpo.className = "event-body";

      const meta = document.createElement("p");
      meta.className = "event-meta";
      meta.textContent =
        `${evento.data} · ${evento.orario} · ${evento.categoria}`;

      const titolo = document.createElement("h3");
      titolo.textContent = evento.titolo;

      const descrizione = document.createElement("p");
      descrizione.textContent = evento.descrizione;

      const sedeTesto = document.createElement("p");
      sedeTesto.className = "event-place";

      const etichetta = document.createElement("strong");
      etichetta.textContent = "Sede: ";

      const sede = sediPerId.get(String(evento.sede_id).trim());

      sedeTesto.append(
        etichetta,
        sede ? sede.nome : "Sede da definire"
      );

      corpo.append(meta, titolo, descrizione, sedeTesto);
      scheda.append(immagine, corpo);
      griglia.append(scheda);
    });
  } catch (errore) {
    console.error("Errore nel caricamento del programma:", errore);
    mostraMessaggio(
      "Non è stato possibile caricare il programma. Riprova più tardi."
    );
  }
}

caricaProgramma();
