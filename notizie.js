(() => {
  "use strict";

  const URL_CSV =
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vQEqdV8_sSzv6TRxEzs-3lladeqY9SMxiaqApCBk20dA4Zya4xIFoN5v8DdEDNJp4ZOF2nbvO_iHLSs/pub?gid=1863054103&single=true&output=csv";

  const lista = document.getElementById("lista-notizie");
  const stato = document.getElementById("stato-notizie");

  if (!lista || !stato) {
    console.error(
      "Non trovo #lista-notizie o #stato-notizie. Controlla index.html."
    );
    return;
  }

  const mostraErrore = (messaggio, errore) => {
    stato.textContent = messaggio;
    stato.style.display = "block";
    lista.replaceChildren();
    lista.style.display = "none";

    if (errore) {
      console.error("Errore nel caricamento delle notizie:", errore);
    }
  };

  if (typeof Papa === "undefined") {
    mostraErrore(
      "Errore: la libreria per caricare le notizie non è disponibile."
    );
    return;
  }

  const normalizzaNome = (valore) =>
    String(valore || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[\s_-]+/g, "");

  const leggiCampo = (riga, nomiPossibili) => {
    const chiave = Object.keys(riga).find((nome) =>
      nomiPossibili.includes(normalizzaNome(nome))
    );

    return chiave ? String(riga[chiave] || "").trim() : "";
  };

  const formattaData = (valore) => {
    if (!valore) return "";

    const data = new Date(valore);

    if (Number.isNaN(data.getTime())) {
      return valore;
    }

    return new Intl.DateTimeFormat("it-IT", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(data);
  };

  const creaLink = (url, testo) => {
    const link = document.createElement("a");
    link.href = url;
    link.textContent = testo;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  };

  stato.textContent = "Caricamento delle notizie…";
  stato.style.display = "block";
  lista.replaceChildren();
  lista.style.display = "none";

  Papa.parse(URL_CSV, {
    download: true,
    header: true,
    skipEmptyLines: true,

    complete: (risultato) => {
      if (risultato.errors && risultato.errors.length > 0) {
        mostraErrore(
          "Il file delle notizie è stato raggiunto, ma contiene dati non leggibili.",
          risultato.errors
        );
        return;
      }

      const notizie = (risultato.data || [])
        .map((riga) => ({
          titolo: leggiCampo(riga, ["titolo", "title", "name"]),
          link: leggiCampo(riga, ["link", "url", "href"]),
          data: leggiCampo(riga, [
            "data",
            "date",
            "pubdate",
            "published",
            "pubblicazione"
          ])
        }))
        .filter((notizia) => {
          const linkValido = /^https?:\/\//i.test(notizia.link);
          return notizia.titolo && linkValido;
        })
        .slice(0, 5);

      if (notizie.length === 0) {
        mostraErrore(
          "Non ci sono notizie leggibili. Controlla che il CSV abbia le colonne titolo, link e data."
        );
        console.error(
          "Dati ricevuti dal CSV delle notizie:",
          risultato.data
        );
        return;
      }

      lista.replaceChildren();

      notizie.forEach((notizia) => {
        const elemento = document.createElement("li");

        if (notizia.data) {
          const data = document.createElement("time");
          const dataConvertita = new Date(notizia.data);

          if (!Number.isNaN(dataConvertita.getTime())) {
            data.dateTime = dataConvertita.toISOString();
          }

          data.textContent = formattaData(notizia.data);
          elemento.appendChild(data);
        }

        const titolo = document.createElement("h3");
        titolo.appendChild(creaLink(notizia.link, notizia.titolo));
        elemento.appendChild(titolo);

        const fonte = document.createElement("p");
        fonte.className = "fonte-notizia";
        fonte.textContent = "Fonte: ANSA Piemonte";
        elemento.appendChild(fonte);

        lista.appendChild(elemento);
      });

      stato.textContent = "";
      stato.style.display = "none";
      lista.style.display = "grid";
    },

    error: (errore) => {
      mostraErrore(
        "Non è stato possibile caricare le notizie. Controlla la connessione e che il foglio sia pubblicato in formato CSV.",
        errore
      );
    }
  });
})();