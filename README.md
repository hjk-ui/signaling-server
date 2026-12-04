# EchoCall signaling server

This is the small WebSocket relay required by the Flutter app. It does not carry audio; it only forwards WebRTC offers, answers, and ICE candidates between two users in the same room.

## Deploy on Render for free

1. Push this `signaling-server` folder to a GitHub repository.
2. On Render, choose **New → Web Service** and select the repository.
3. Set **Root Directory** to `signaling-server` if the folder is inside a larger repository.
4. Build command: `npm install`
5. Start command: `npm start`
6. Choose the **Free** instance type and deploy.

Render gives you a URL like `https://your-service.onrender.com`. Put this WebSocket URL into the Flutter app:

```text
wss://your-service.onrender.com/ws
```

Both users must enter the same room code. The service allows a maximum of two users per room.
