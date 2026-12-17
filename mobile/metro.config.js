const { getDefaultConfig } = require('expo/metro-config');
const http = require('node:http');

const config = getDefaultConfig(__dirname);
const enhance = config.server.enhanceMiddleware;

// Expo Go can reach Metro even when the phone cannot reach port 3000.
config.server.enhanceMiddleware = (middleware, server) => {
  const metro = enhance ? enhance(middleware, server) : middleware;
  return (req, res, next) => {
    if (!req.url.startsWith('/_repup/api/')) return metro(req, res, next);
    if (!['GET', 'POST'].includes(req.method) || req.headers['x-repup-native'] !== '1') {
      res.writeHead(403).end();
      return;
    }
    const headers = { 'Content-Type': 'application/json' };
    if (req.headers.authorization) headers.Authorization = req.headers.authorization;
    const api = http.request({
      hostname: '127.0.0.1',
      port: 3000,
      path: req.url.slice('/_repup'.length),
      method: req.method,
      headers,
    }, (response) => {
      res.writeHead(response.statusCode, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      response.pipe(res);
    });
    api.on('error', () => {
      if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'O Expo não conseguiu acessar a API na porta 3000.' }));
    });
    req.pipe(api);
  };
};

module.exports = config;
