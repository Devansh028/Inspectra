let ioInstance = null;

export function initSocket(io) {
  ioInstance = io;
  io.on('connection', (socket) => {
    socket.emit('notification', { type: 'system', message: 'Connected to Inspectra live channel' });
    socket.on('joinWorkspace', (workspaceId) => socket.join(`workspace:${workspaceId}`));
    socket.on('leaveWorkspace', (workspaceId) => socket.leave(`workspace:${workspaceId}`));
    socket.on('joinProject', (projectId) => socket.join(`project:${projectId}`));
    socket.on('leaveProject', (projectId) => socket.leave(`project:${projectId}`));
  });
}

export function emit(event, payload, room = null) {
  if (!ioInstance) return;
  if (room) ioInstance.to(room).emit(event, payload);
  else ioInstance.emit(event, payload);
}
