import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('database.sqlite');
db.pragma('journal_mode = WAL');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    google_id TEXT
  );

  CREATE TABLE IF NOT EXISTS rutas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    viajero_id INTEGER,
    origen TEXT,
    destino TEXT,
    fecha TEXT,
    max_desvio_km INTEGER,
    precio_km REAL DEFAULT 0,
    precio_gestion REAL DEFAULT 0,
    status TEXT DEFAULT 'activa',
    FOREIGN KEY (viajero_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS pedidos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER,
    viajero_id INTEGER,
    ruta_id INTEGER,
    producto TEXT,
    origen TEXT,
    destino TEXT,
    estado TEXT DEFAULT 'Buscando viajero', -- Buscando viajero, Producto comprado, En tránsito, Entregado
    FOREIGN KEY (cliente_id) REFERENCES users(id),
    FOREIGN KEY (viajero_id) REFERENCES users(id),
    FOREIGN KEY (ruta_id) REFERENCES rutas(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // === API ROUTES ===

  app.post('/api/auth/login', (req, res) => {
    const { name, email, googleId } = req.body;
    let user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    
    if (!user) {
      const info = db.prepare('INSERT INTO users (name, email, google_id) VALUES (?, ?, ?)').run(name, email, googleId);
      user = { id: info.lastInsertRowid, name, email, google_id: googleId };
    }
    res.json({ user });
  });

  // RUTAS
  app.get('/api/rutas', (req, res) => {
    const rutas = db.prepare('SELECT rutas.*, users.name as viajero_name FROM rutas JOIN users ON rutas.viajero_id = users.id').all();
    res.json(rutas);
  });

  app.post('/api/rutas', (req, res) => {
    const { viajero_id, origen, destino, fecha, max_desvio_km, precio_km, precio_gestion } = req.body;
    const info = db.prepare('INSERT INTO rutas (viajero_id, origen, destino, fecha, max_desvio_km, precio_km, precio_gestion) VALUES (?, ?, ?, ?, ?, ?, ?)').run(viajero_id, origen, destino, fecha, max_desvio_km, precio_km || 0, precio_gestion || 0);
    const newRuta = db.prepare('SELECT * FROM rutas WHERE id = ?').get(info.lastInsertRowid);
    res.json(newRuta);
  });

  // PEDIDOS
  app.get('/api/pedidos', (req, res) => {
    const pedidos = db.prepare('SELECT pedidos.*, cliente.name as cliente_name, viajero.name as viajero_name, rutas.origen as ruta_origen, rutas.destino as ruta_destino FROM pedidos LEFT JOIN users as cliente ON cliente.id = pedidos.cliente_id LEFT JOIN users as viajero ON viajero.id = pedidos.viajero_id LEFT JOIN rutas ON rutas.id = pedidos.ruta_id').all();
    res.json(pedidos);
  });

  app.post('/api/pedidos', (req, res) => {
    const { cliente_id, producto, origen, destino } = req.body;
    const info = db.prepare('INSERT INTO pedidos (cliente_id, producto, origen, destino) VALUES (?, ?, ?, ?)').run(cliente_id, producto, origen, destino);
    const newPedido = db.prepare('SELECT * FROM pedidos WHERE id = ?').get(info.lastInsertRowid);
    res.json(newPedido);
  });

  app.put('/api/pedidos/:id/estado', (req, res) => {
    const { estado } = req.body;
    db.prepare('UPDATE pedidos SET estado = ? WHERE id = ?').run(estado, req.params.id);
    res.json({ success: true, estado });
  });

  app.put('/api/pedidos/:id/ruta', (req, res) => {
    const { ruta_id, viajero_id } = req.body;
    db.prepare('UPDATE pedidos SET ruta_id = ?, viajero_id = ?, estado = ? WHERE id = ?').run(ruta_id, viajero_id, 'Producto comprado', req.params.id);
    res.json({ success: true });
  });

  // === VITE MIDDLEWARE ===
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
