## WebSocket Events

Socket.IO namespace: `/ws`

### Connecting
- URL: `ws://localhost:3000/ws`
- Auth: provide JWT access token via either:
  - `auth: { token: '<accessToken>' }` in client options, or
  - query string `?token=<accessToken>`

Example (Node/Browser):
```typescript
import { io } from 'socket.io-client';
const socket = io('http://localhost:3000/ws', { auth: { token: ACCESS_TOKEN } });

socket.on('connect', () => console.log('connected'));
socket.on('disconnect', () => console.log('disconnected'));
```

### Events
- `ping` (client -> server): any payload
  - Response: server emits `pong` to the same client with `{ ts, echo }`
  - Example:
    ```typescript
    socket.emit('ping', { hello: 'world' });
    socket.on('pong', (msg) => console.log('pong', msg));
    ```
- `budget_alert` (server -> all clients): `{ userId, ...payload }`
  - Emitted when `/notifications/emit` is called with `{ type: 'budget_alert' }`
  - Example listener:
    ```typescript
    socket.on('budget_alert', (evt) => {
      if (evt.userId === CURRENT_USER_ID) {
        // handle alert
      }
    });
    ```

### Disconnect policy
- The gateway verifies the token at connection time; invalid or missing tokens cause immediate disconnect.