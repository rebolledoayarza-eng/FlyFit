// Devuelve como calendario (.ics) el plan que arma la app en el teléfono.
// Se usa con un formulario POST para que el iPhone abra "Agregar al calendario" directamente.
// No guarda nada: solo valida el texto y lo responde.
module.exports = (req, res) => {
  if (req.method !== "POST") return res.status(405).send("Usa POST");
  const body = req.body || {}, ics = typeof body === "string" ? new URLSearchParams(body).get("ics") : body.ics;
  if (typeof ics !== "string" || !ics.startsWith("BEGIN:VCALENDAR") || !ics.trimEnd().endsWith("END:VCALENDAR") || ics.length > 200000)
    return res.status(400).send("Calendario no válido");
  res.setHeader("Content-Type", "text/calendar; charset=utf-8");
  res.setHeader("Content-Disposition", 'inline; filename="flyfit.ics"');
  res.setHeader("Cache-Control", "no-store");
  res.status(200).send(ics);
};
