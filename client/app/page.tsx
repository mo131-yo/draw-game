"use client";

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export default function GamePage() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const socketRef = useRef<Socket | null>(null);
    
    // States
    const [isJoined, setIsJoined] = useState(false);
    const [name, setName] = useState("");
    const [roomId, setRoomId] = useState("");
    const [players, setPlayers] = useState<string[]>([]); // Тоглогчдын жагсаалт
    const [color, setColor] = useState("#000000");
    const [isDrawing, setIsDrawing] = useState(false);

    const [timeLeft, setTimeLeft] = useState<number | null>(null);
    const [canDraw, setCanDraw] = useState(true);
    

    useEffect(() => {
        if (!isJoined) return;

        // Backend сервертэй холбогдох
        socketRef.current = io("http://localhost:3001");

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');

        // Өрөөнд нэгдэх хүсэлт илгээх
        socketRef.current.emit('join-room', { roomId, userName: name });

        // Тоглогчдын жагсаалт шинэчлэгдэх үед (Backend-ээс ирэх event)
        socketRef.current.on('update-players', (playerList: string[]) => {
            setPlayers(playerList);
        });

        // Бусад тоглогчийн зурж буйг хүлээж авах
        socketRef.current.on('draw-line', (data: any) => {
            if (ctx) drawLine(ctx, data.lastX, data.lastY, data.x, data.y, data.color);
        });

        // Самбар цэвэрлэх
        socketRef.current.on('clear-canvas', () => {
            ctx?.clearRect(0, 0, canvas?.width || 600, canvas?.height || 400);
        });

        return () => {
            socketRef.current?.disconnect();
        };
    }, [isJoined]);

    const drawLine = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, lineColor: string) => {
        ctx.beginPath();
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    };

    useEffect(() => {
    if (!isJoined || !socketRef.current) return;

    // Таймер шинэчлэгдэх үед
    socketRef.current.on('timer-update', (seconds: number) => {
        setTimeLeft(seconds);
        setCanDraw(true);
    });

    // Цаг дуусах үед
    socketRef.current.on('time-up', () => {
        setCanDraw(false);
        alert("Хугацаа дууслаа!");
    });

}, [isJoined]);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDrawing || !canDraw || !socketRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const lastX = x - e.movementX;
        const lastY = y - e.movementY;

        drawLine(ctx, lastX, lastY, x, y, color);
        socketRef.current.emit('draw-line', { roomId, x, y, lastX, lastY, color });
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (ctx && canvas && socketRef.current) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            socketRef.current.emit('clear-canvas', roomId);
        }
    };

    // 1. Нэвтрэх хэсэг (Lobby)
    if (!isJoined) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-indigo-600 p-6">
                <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-sm">
                    <h1 className="text-3xl font-black text-center mb-6 text-indigo-600">Gartic Phone</h1>
                    <div className="space-y-4 text-black">
                        <input 
                            className="w-full p-4 border-2 border-gray-100 rounded-2xl outline-none focus:border-indigo-500 transition"
                            placeholder="Таны нэр"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                        <input 
                            className="w-full p-4 border-2 border-gray-100 rounded-2xl outline-none focus:border-indigo-500 transition"
                            placeholder="Өрөөний код (Жишээ: 123)"
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                        />
                        <button 
                            className="w-full py-4 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-2xl shadow-lg transition active:scale-95"
                            onClick={() => name && roomId && setIsJoined(true)}
                        >
                            Өрөөнд нэгдэх
                        </button>
                    </div>
                </div>
            </div>
        );
    }

   const startGame = () => {
    if (socketRef.current) {
        socketRef.current.emit('start-game', roomId);
        console.log("Тоглоом эхлэх хүсэлт илгээлээ:", roomId);
    }
};

    // 2. Тоглоомын хэсэг
    return (
        <main className="flex flex-col lg:flex-row items-start justify-center min-h-screen bg-gray-100 p-4 gap-6 text-black">
            {/* Тоглогчдын жагсаалт (Sidebar) */}
            <div className="w-full lg:w-64 bg-white p-6 rounded-3xl shadow-xl">
                <h2 className="text-xl font-bold mb-4 border-b pb-2">Тоглогчид ({players.length})</h2>
                <ul className="space-y-3">
                    {players.map((p, i) => (
                        <li key={i} className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl">
                            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                            <span className="font-medium">{p} {p === name ? "(Та)" : ""}</span>
                        </li>
                    ))}
                </ul>
                <div className="mt-6 p-3 bg-indigo-50 rounded-xl text-xs text-indigo-600 font-bold text-center">
                    ӨРӨӨ: {roomId}
                </div>
            </div>

            {/* Зурдаг хэсэг */}
            <div className="bg-white p-4 rounded-3xl shadow-xl flex flex-col gap-4">
                <div className="flex justify-between items-center px-2">
                    <div className="flex gap-4 items-center">
                        <input 
                            type="color" 
                            value={color} 
                            onChange={(e) => setColor(e.target.value)} 
                            className="w-10 h-10 cursor-pointer rounded-lg overflow-hidden border-none" 
                        />
                        <button 
                            onClick={clearCanvas} 
                            className="bg-red-50 text-red-500 px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-500 hover:text-white transition"
                        >
                            Цэвэрлэх
                        </button>
                    </div>
                </div>
                {/* Canvas-ийн дээр байрлуулна */}
<div className="flex justify-between items-center mb-4">
    <div className={`text-2xl font-black ${timeLeft !== null && timeLeft <= 10 ? 'text-red-500 animate-bounce' : 'text-indigo-600'}`}>
        {timeLeft !== null ? `⏰ ${timeLeft}с` : "Тоглоом эхлээгүй"}
    </div>
    
    {!timeLeft && (
        <button 
            onClick={startGame}
            className="bg-green-500 text-white px-6 py-2 rounded-xl font-bold hover:bg-green-600 transition"
        >
            Тоглоомыг эхлүүлэх
        </button>
    )}
</div>
                
                <canvas
                    ref={canvasRef}
                    onMouseDown={() => setIsDrawing(true)}
                    onMouseUp={() => setIsDrawing(false)}
                    onMouseLeave={() => setIsDrawing(false)}
                    onMouseMove={handleMouseMove}
                    width={600}
                    height={400}
                    className="border-4 border-gray-50 rounded-2xl cursor-crosshair bg-white touch-none"
                />
            </div>
        </main>
    );
}