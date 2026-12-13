// Reads ?page= and ?limit= from the web address. Defaults: page 1, 5 rows.
function getPaging(req) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 5));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

module.exports = { getPaging };
