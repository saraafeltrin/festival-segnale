# Scheda dati — Segnale

## Fonte dei dati

Gli eventi, le sedi e le notizie sono gestiti in un foglio Google pubblicato sul web
e letti dal sito tramite indirizzi CSV. I dati pubblicati sono leggibili da chiunque
disponga degli indirizzi; non inserire informazioni private.

## Schede del foglio

- `eventi`: contiene gli appuntamenti del festival. La prima riga contiene i nomi dei campi.
- `sedi`: contiene le sedi e i relativi identificativi. La prima riga contiene i nomi dei campi.
- `notizie`: contiene titolo, link e data delle notizie importate dal feed RSS.

## Aggiornamento

Chi aggiorna eventi o sedi modifica le righe nel foglio Google, senza cambiare i file
JSON o fare un commit. Il sito legge i dati pubblicati in formato CSV.

Gli identificativi letti dal CSV sono testo. Se un evento indica una sede non presente
nella scheda `sedi`, il Programma mostra «Sede da definire».

## Nota

Il foglio pubblicato contiene soltanto dati destinati alla consultazione pubblica.