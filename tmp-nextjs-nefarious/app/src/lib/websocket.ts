import WebSocket from 'ws';

const WEBSOCKET_URL = process.env.WEBSOCKET_URL;

export const WEBSOCKET_ACTIONS = {
    UPDATED: 'UPDATED',
    REMOVED: 'REMOVED',
};

type Action = (typeof WEBSOCKET_ACTIONS)[keyof typeof WEBSOCKET_ACTIONS];

export function sendWebSocketMessage(action: Action, type: string, data: any) {
    if (!WEBSOCKET_URL) {
        console.warn('WEBSOCKET_URL not set, skipping message.');
        return;
    }

    console.log(`Sending "${action}" websocket message for media type ${type}`);

    try {
        const ws = new WebSocket(WEBSOCKET_URL, { timeout: 5000 });

        ws.on('open', () => {
            ws.send(
                JSON.stringify({
                    action,
                    type,
                    data,
                })
            );
            ws.close();
        });

        ws.on('error', (error) => {
            console.error('Failed to connect to websocket server:', WEBSOCKET_URL, error.message);
        });
    } catch (e: any) {
        console.error('Exception creating websocket connection:', e.message);
    }
}
