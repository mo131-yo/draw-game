// // // client/script.js дотор
// // const socket = io("http://localhost:3000"); // Серверийн хаягаа зааж өгнө

// "use client";

// import { useEffect, useRef, useState } from 'react';
// import { io } from 'socket.io-client';

// export default function GamePage() {
//     const canvasRef = useRef<HTMLCanvasElement>(null);
//     const socketRef = useRef<any>(null);
//     const [isDrawing, setIsDrawing] = useState(false);

//     useEffect(() => {
//         // 1. Сервертэй холбогдох
//         socketRef.current = io("http://localhost:3001");

//         const canvas = canvasRef.current;
//         if (!canvas) return;
//         const ctx = canvas.getContext('2d');
//         if (!ctx) return;

//         // 2. Серверээс ирж буй зургийг хүлээж авах
//         socketRef.current.on('draw-line', (data: any) => {
//             const { x, y, lastX, lastY } = data;
//             drawLine(ctx, lastX, lastY, x, y);
//         });

//         return () => { socketRef.current.disconnect(); };
//     }, []);

//     const drawLine = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) => {
//         ctx.beginPath();
//         ctx.strokeStyle = 'black';
//         ctx.lineWidth = 3;
//         ctx.lineCap = 'round';
//         ctx.moveTo(x1, y1);
//         ctx.lineTo(x2, y2);
//         ctx.stroke();
//         ctx.closePath();
//     };

//     const handleMouseMove = (e: React.MouseEvent) => {
//         if (!isDrawing) return;
//         const canvas = canvasRef.current;
//         if (!canvas) return;
//         const ctx = canvas.getContext('2d');
//         if (!ctx) return;

//         const rect = canvas.getBoundingClientRect();
//         const x = e.clientX - rect.left;
//         const y = e.clientY - rect.top;

//         // Өмнөх координатаас одоогийн координат хүртэл зурах
//         // Энд өмнөх координатыг хадгалах логик хэрэгтэй
//         // Энгийн байлгах үүднээс шууд сервер рүү илгээе:
//         socketRef.current.emit('draw-line', { x, y, lastX: x - e.movementX, lastY: y - e.movementY });
//         drawLine(ctx, x - e.movementX, y - e.movementY, x, y);
//     };

//     return (
//         <main className="flex min-h-screen flex-col items-center justify-center bg-gray-100">
//             <h1 className="text-2xl font-bold mb-4 text-black">Gartic Phone Prototype</h1>
//             <canvas
//                 ref={canvasRef}
//                 onMouseDown={() => setIsDrawing(true)}
//                 onMouseUp={() => setIsDrawing(false)}
//                 onMouseOut={() => setIsDrawing(false)}
//                 onMouseMove={handleMouseMove}
//                 width={600}
//                 height={400}
//                 className="bg-white shadow-2xl border border-gray-300 rounded-lg cursor-crosshair"
//             />
//         </main>
//     );
// }









"use client";

import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

export default function GamePage() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const socketRef = useRef<any>(null);
    
    // States
    const [isDrawing, setIsDrawing] = useState(false);
    const [color, setColor] = useState("#000000"); // Өнгө хадгалах
    const [name, setName] = useState(""); // Хэрэглэгчийн нэр
    const [isJoined, setIsJoined] = useState(false); // Лобид орсон эсэх

    useEffect(() => {
        socketRef.current = io("http://localhost:3001");

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Бусад хүмүүсийн зургийг хүлээж авах
        socketRef.current.on('draw-line', (data: any) => {
            drawLine(ctx, data.lastX, data.lastY, data.x, data.y, data.color);
        });

        // Самбар цэвэрлэх командыг хүлээж авах
        socketRef.current.on('clear-canvas', () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        });

        return () => { socketRef.current.disconnect(); };
    }, [isJoined]); // Лобид орох үед canvas ачаална

    const drawLine = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, lineColor: string) => {
        ctx.beginPath();
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const lastX = x - e.movementX;
        const lastY = y - e.movementY;

        drawLine(ctx, lastX, lastY, x, y, color);
        socketRef.current.emit('draw-line', { x, y, lastX, lastY, color });
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (ctx && canvas) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            socketRef.current.emit('clear-canvas');
        }
    };

    const joinGame = () => {
        if (name.trim()) {
            setIsJoined(true);
            socketRef.current.emit('join-game', name);
        }
    };

    if (!isJoined) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-blue-500">
                <div className="bg-white p-8 rounded-xl shadow-2xl">
                    <h1 className="text-2xl font-bold mb-4 text-center">Gartic Phone</h1>
                    <input 
                        className="border p-2 rounded w-full mb-4 text-black"
                        placeholder="Нэрээ оруулна уу..."
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                    <button 
                        className="bg-green-500 text-white w-full p-2 rounded hover:bg-green-600"
                        onClick={joinGame}
                    >
                        Тоглоомд нэгдэх
                    </button>
                </div>
            </div>
        );
    }

    return (
        <main className="flex flex-col items-center justify-center min-h-screen bg-gray-200 p-4">
            <div className="bg-white p-4 rounded-lg shadow-lg flex flex-col gap-4">
                <div className="flex justify-between items-center px-2">
                    <span className="font-bold text-black">Тоглогч: {name}</span>
                    <div className="flex gap-2">
                        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="cursor-pointer" />
                        <button onClick={clearCanvas} className="bg-red-500 text-white px-3 py-1 rounded text-sm">Цэвэрлэх</button>
                    </div>
                </div>
                
                <canvas
                    ref={canvasRef}
                    onMouseDown={() => setIsDrawing(true)}
                    onMouseUp={() => setIsDrawing(false)}
                    onMouseMove={handleMouseMove}
                    width={600}
                    height={400}
                    className="border border-gray-300 rounded cursor-crosshair"
                />
            </div>
        </main>
    );
}