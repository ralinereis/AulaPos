'use strict';
const fs = require('fs');
const http = require('http');
const https = require('https');
const storage = require('./server/storage');
const { createApp, seedIfEmpty } = require('./server/app');

const PORT = parseInt(process.env.PORT || '3000', 10);
// Por padrão atende somente este computador. Para a rede local use HOST=0.0.0.0 (e prefira HTTPS).
const HOST = process.env.HOST || '127.0.0.1';

async function main() {
  await storage.init();
  const criou = await seedIfEmpty();
  storage.startBackupSchedule();
  const app = createApp();

  let server, proto = 'http';
  if (process.env.HTTPS_KEY && process.env.HTTPS_CERT) {
    server = https.createServer({ key: fs.readFileSync(process.env.HTTPS_KEY), cert: fs.readFileSync(process.env.HTTPS_CERT) }, app);
    proto = 'https';
  } else {
    server = http.createServer(app);
    if (process.env.NODE_ENV === 'production') {
      console.warn('ATENÇÃO: produção sem HTTPS_KEY/HTTPS_CERT. Use HTTPS direto ou um proxy reverso com TLS.');
    }
  }

  server.listen(PORT, HOST, () => {
    console.log('==============================================');
    console.log(' Clínica de Psicologia – sistema de gestão');
    console.log(` Acesse: ${proto}://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
    console.log(` Dados:  ${storage.DATA_DIR}`);
    if (criou) {
      console.log(' Primeira execução: usuários criados (troque as senhas no primeiro acesso):');
      console.log('   admin / Admin@123   psicologo / Psi@12345   financeiro / Fin@12345');
    }
    console.log(' Para encerrar: Ctrl+C');
    console.log('==============================================');
  });

  let closing = false;
  const shutdown = async () => {
    if (closing) return;
    closing = true;
    console.log('\nEncerrando... criando backup final.');
    try { await storage.createBackup('encerramento'); } catch (e) { console.error(e.message); }
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch(err => {
  console.error('Falha ao iniciar o sistema:', err.message);
  process.exit(1);
});
