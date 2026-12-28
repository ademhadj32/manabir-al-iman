/* Mise en forme commune des hadiths, sans modifier le texte */
M.cleanHadith = function (t) { return t.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/[ \t]+/g, ' ').replace(/\s+([،.:])/g, '$1').replace(/"\s*([^"]*?)\s*"/g, '«$1»').trim(); };
