// // 1. Шинэ функц: Өрөөний код хуулах
// const copyInviteLink = () => {
//     const inviteText = `Миний Gartic Phone өрөөнд нэгдээрэй! Код: ${roomId}`;
//     navigator.clipboard.writeText(inviteText);
//     alert("Урилга хуулагдлаа! Найз руугаа илгээгээрэй.");
// };

// // 2. Шинэ функц: Санамсаргүй өрөө үүсгэх (Lobby-д)
// const createRandomRoom = () => {
//     const randomId = Math.random().toString(36).substring(2, 7).toUpperCase();
//     setRoomId(randomId);
// };

// // UI хэсэгт (Lobby дотор) нэмэх:
// if (!isJoined) {
//     return (
//         <div className="flex flex-col items-center justify-center min-h-screen bg-indigo-600 p-6">
//             <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-sm">
//                 <h1 className="text-3xl font-black text-center mb-6 text-indigo-600">Gartic Phone</h1>
//                 <div className="space-y-4 text-black">
//                     <input 
//                         className="w-full p-4 border-2 border-gray-100 rounded-2xl outline-none focus:border-indigo-500 transition"
//                         placeholder="Таны нэр"
//                         value={name}
//                         onChange={(e) => setName(e.target.value)}
//                     />
//                     <div className="flex gap-2">
//                         <input 
//                             className="flex-1 p-4 border-2 border-gray-100 rounded-2xl outline-none focus:border-indigo-500 transition"
//                             placeholder="Өрөөний код"
//                             value={roomId}
//                             onChange={(e) => setRoomId(e.target.value)}
//                         />
//                         <button 
//                             onClick={createRandomRoom}
//                             className="p-4 bg-gray-100 rounded-2xl hover:bg-gray-200 transition"
//                             title="Шинэ код үүсгэх"
//                         >
//                             🎲
//                         </button>
//                     </div>
//                     <button 
//                         className="w-full py-4 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-2xl shadow-lg transition active:scale-95"
//                         onClick={() => name && roomId && setIsJoined(true)}
//                     >
//                         Тоглоом эхлүүлэх
//                     </button>
//                 </div>
//             </div>
//         </div>
//     );
// }

// function setRoomId(randomId: string) {
//     throw new Error("Function not implemented.");
// }
