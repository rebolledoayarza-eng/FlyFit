// Indica si la conexión con Strava está configurada en Vercel (sin revelar los valores).
const {missing} = require("./_lib");
module.exports = (req, res) => { res.setHeader("Cache-Control", "no-store"); res.status(200).json({configured: !missing()}); };
