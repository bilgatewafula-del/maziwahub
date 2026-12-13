// Last stop for every error. It makes sure the page NEVER hangs and never shows secrets.
module.exports = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request body is not valid JSON' });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File is too large. The maximum is 2 MB' });
  }
  if (err.name === 'MulterError') {
    return res.status(400).json({ error: 'Upload problem: ' + err.message });
  }
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err); // full details only in the server log
  res.status(500).json({ error: 'Something went wrong on the server' });
};
