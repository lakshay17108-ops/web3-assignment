const EventEmitter = require('events');

class AppEventEmitter extends EventEmitter {}

const appEvents = new AppEventEmitter();

appEvents.on('user:registered', ({ id, username, email, role }) => {
  console.log(`[event:user:registered] ${username} (${email}) registered as ${role} [${id}]`);
});

appEvents.on('user:loggedIn', ({ id, username, role }) => {
  console.log(`[event:user:loggedIn] ${username} (${role}) logged in [${id}]`);
});

appEvents.on('note:created', ({ noteId, owner, title }) => {
  console.log(`[event:note:created] Note "${title}" (${noteId}) created by ${owner}`);
});

appEvents.on('note:updated', ({ noteId, owner, title }) => {
  console.log(`[event:note:updated] Note "${title}" (${noteId}) updated by ${owner}`);
});

appEvents.on('note:deleted', ({ noteId, owner }) => {
  console.log(`[event:note:deleted] Note ${noteId} deleted by ${owner}`);
});

appEvents.on('chat:message', ({ room, username, message }) => {
  console.log(`[event:chat:message] Broadcasted in #${room} by ${username}: ${message}`);
});

module.exports = appEvents;
