const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

// Guardar las salas y sus usuarios
const rooms = {};

wss.on('connection', (ws) => {
  let currentRoom = null;

  ws.on('message', (message) => {
    const data = JSON.parse(message);

    if (data.type === 'join') {
      currentRoom = data.room;
      if (!rooms[currentRoom]) rooms[currentRoom] = [];
      rooms[currentRoom].push(ws);
      console.log(`Usuario unido a la sala: ${currentRoom}`);
    } 
    
    if (data.type === 'sync') {
      // Reenviar la acción (play, pause, time) a todos los demás en la misma sala
      if (rooms[currentRoom]) {
        rooms[currentRoom].forEach(client => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
          }
        });
      }
    }
  });

  ws.on('close', () => {
    if (currentRoom && rooms[currentRoom]) {
      rooms[currentRoom] = rooms[currentRoom].filter(client => client !== ws);
    }
  });
});

console.log('Servidor WebSocket corriendo en ws://localhost:8080');