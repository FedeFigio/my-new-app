import React, { useEffect, useState } from 'react'
import editicon from '../assets/icons/edit.svg'
import confirmicon from '../assets/icons/confirm.svg'
import deleteicon from '../assets/icons/delete.svg'
import { formatDateIT } from '../utils'

const Rooms = () => {

    const [rooms, setRooms] = useState(null)

    const [roomSelected, setRoomSelected] = useState(null)
    const [bookings, setBookings] = useState([])

    const [modal, setModal] = useState({
        show: false,
        room: null,
    })
    const [modalEdit, setModalEdit] = useState({
        show: false,
        room: null,
    })

    const [formData, setFormData] = useState({
        name: '',
        notes: '',
        start_date: '',
        end_date: '',
        isTeamLeader: false
    });

    const [formDataEdit, setFormDataEdit] = useState({
        name: '',
        notes: '',
        start_date: '',
        end_date: '',
        isTeamLeader: false
    });
    console.log(formDataEdit);

    const [bookingsByRoom, setBookingsByRoom] = useState({});

    const loadBookingsForRooms = async () => {
        if (!rooms) return;

        const data = {};

        for (const letter in rooms) {
            for (const room of rooms[letter]) {

                if (!room) continue;   // <--- evita crash
                if (!room.id) continue;

                if (room.currentBookings?.length) {
                    const bookings = await window.electron.bookingsStore.getBookingsForRoom(
                        room.currentBookings
                    );
                    data[room.id] = bookings;
                } else {
                    data[room.id] = [];
                }
            }
        }

        setBookingsByRoom(data);
    };



    const loadRooms = async () => {
        const rooms = await window.electron.roomsStore.getRooms();

        setRooms(rooms);
        return rooms;
    };
    const editBooking = async (letter, roomId) => {
        await window.electron.bookingsStore.editBooking(letter, roomId, formDataEdit.id, formDataEdit);


        await loadRooms();



    };
    const doneBooking = async (letter, roomId, bookingId) => {
        await window.electron.bookingsStore.doneBooking(letter, roomId, bookingId);


        await loadRooms();



    };

    const deleteBooking = async (letter, roomId, bookingId) => {
        await window.electron.bookingsStore.deleteBooking(letter, roomId, bookingId);


        await loadRooms();



    };

    const addBooking = async () => {
        const bookings = await window.electron.bookingsStore.addBooking({ ...formData, roomId: roomSelected.room.id, id: "bkg_" + Date.now() }, roomSelected.letter);
        const rooms = await loadRooms();
        const newCurrentBookings = rooms[roomSelected.letter].find(r => r.id === roomSelected.room.id).currentBookings;

        await getBookingsForRoom(newCurrentBookings);
        // setbookings(bookings);
    };


    const getBookingsForRoom = async (bookingsIds) => {
        const bookings = await window.electron.bookingsStore.getBookingsForRoom(bookingsIds);

        setBookings(bookings);
    };

    useEffect(() => {

        loadRooms();

    }, [])
    useEffect(() => {
        if (rooms) {

            loadBookingsForRooms();
        }

    }, [rooms])




    const renderSections = () => {

        return Object.entries(rooms).map(([letter, rooms], i) => {

            return <div key={i} className='w-full p-4 flex flex-col shadow-2xl rounded-2xl '>
                <span className='text-3xl font-bold mb-2'>{letter}</span>
                <div className={`grid ${roomSelected ? "grid-cols-4" : "grid-cols-6"}  gap-4`}>
                    {renderRooms(rooms, letter)}
                </div>

            </div>

        });
    };
    const renderRooms = (rooms, letter) => {
        return rooms?.map((room, index) => {

            const book = bookingsByRoom[room.id] || []

            return <div onClick={() => {
                setRoomSelected({ room: room, letter })
            }} key={index} className={`cursor-pointer  ${book.length == 2 && "bg-red-300 hover:bg-red-500"}  ${book.length == 1 && "bg-yellow-300 hover:bg-yellow-500"}  ${book.length == 0 && "bg-green-300 hover:bg-green-500"}  min-h-[150px] rounded-2xl shadow-2xl p-2`}>
                <span className='text-2xl'>

                    {room.id}
                </span>
                <div >
                    <div>

                        <span>ospiti: </span><span>{book.length} </span>
                    </div>
                    <div className='flex flex-col gap-4 mt-2'>

                        {book.map(b => {
                            const today = new Date();
                            const tomorrow = new Date();
                            tomorrow.setDate(today.getDate() + 1);

                            // trasformiamo "domani" in yyyy-mm-dd
                            const tomorrowStr = tomorrow.toISOString().split("T")[0];

                            // end_date è esattamente domani
                            const endsTomorrow = b.end_date === tomorrowStr;

                            return (
                                <div
                                    key={b.id}
                                    className={`flex flex-col ${endsTomorrow ? "bg-blue-300" : ""} p-1 rounded-sm`}
                                >
                                    <div className='flex justify-between items-center'>
                                        {b.name}
                                    </div>
                                                    <span className={`self-start text-[12px] ${b.isTeamLeader?"bg-amber-700":"bg-blue-700"} rounded-sm text-white flex items-center justify-center p-1`}>{b.isTeamLeader ? "Capo squadra" : "Operaio"}</span>


                                    <div className='flex justify-between text-[12px]'>
                                        <span>Dal: {formatDateIT(b.start_date)}</span>
                                        <span>Al: {formatDateIT(b.end_date)}</span>
                                    </div>
                                </div>
                            );
                        })}

                    </div>
                    {/* <span>{room.users.length} </span> */}
                </div>
            </div>
        })
    }


    const renderGuests = (roomId) => {
        return bookingsByRoom[roomId]?.map((user, index) => {

            return <div key={index} className='  w-full min-h-[150px] rounded-2xl shadow-2xl p-2 flex flex-col bg-white'>
                <div className='flex justify-between'>

                <span className='text-2xl'>{user.name}</span>
                <span className={`text-sm ${user.isTeamLeader?"bg-amber-700":"bg-blue-700"} rounded-sm text-white flex items-center justify-center p-2`}>{user.isTeamLeader ? "Capo squadra" : "Operaio"}</span>
                </div>
                <div>

                    <span>Dal: </span>
                    <span>{formatDateIT(user.start_date)}</span>
                </div>
                <div>

                    <span>Al: </span>
                    <span>{formatDateIT(user.end_date)}</span>
                </div>
                <span className="mt-3 p-3 bg-gray-50 rounded-xl border text-sm text-gray-600 italic">{user.notes}</span>

                <div className='flex justify-end gap-4 mt-3'>
                    <img onClick={() => doneBooking(roomSelected.letter, roomId, user.id)} src={confirmicon} alt="" className='cursor-pointer w-[30px] hover:bg-green-200 rounded-sm  ' />
                    <img onClick={() => {
                        setFormDataEdit(user);
                        setModalEdit({ ...modalEdit, show: true, })

                    }} src={editicon} alt="" className='cursor-pointer w-[30px]  hover:bg-blue-200 rounded-sm ' />
                    <img onClick={() => deleteBooking(roomSelected.letter, roomId, user.id)} src={deleteicon} alt="" className='cursor-pointer w-[30px]  hover:bg-red-200 rounded-sm ' />

                </div>
            </div>
        })
    }



    return (

        <div className='w-full h-full flex'>

            {/* <div className={`${roomSelected ? "w-8/12" : "w-full"}  h-full  grid ${roomSelected ? "grid-cols-3" : "grid-cols-4"} gap-4 p-4 overflow-auto scrollbar-hide`}>
                {renderSections()}
            </div> */}
            <div className={`${roomSelected ? "w-8/12" : "w-full"} flex flex-col gap-4 h-full overflow-auto p-4`}>
                {rooms && renderSections()}
            </div>
            <div className={`${roomSelected ? "w-4/12" : "hidden"}  h-full  p-4 flex flex-col bg-amber-200`}>
                <div className='flex justify-between'>

                    <span className='text-4xl'>{roomSelected?.room.id}</span>
                    <button className='  text-4xl cursor-pointer' onClick={() => setRoomSelected(null)}>X</button>
                </div>
                <div className='flex flex-col gap-2 mt-4'>

                    <span>{roomSelected?.room.type}</span>
                    <span>{roomSelected?.room.price}</span>
                </div>
                <div className='flex flex-col gap-4 mt-4'>

                    {renderGuests(roomSelected?.room.id,)}
                </div>
                <div className='flex justify-center mt-4'>
                    <button className=' text-2xl cursor-pointer bg-amber-500 hover:bg-amber-700  font-bold py-2 px-4 rounded-full' onClick={() => setModal({ show: true, room: roomSelected })}>Aggiungi ospite</button>
                </div>
            </div>
            {modal.show && <div className=' fixed top-1/2 left-1/2 flex flex-col gap-4 w-1/4  p-4 rounded-2xl -translate-x-1/2 -translate-y-1/2 bg-amber-100'>
                <div className='flex justify-between'>

                    <span className='text-4xl'>{roomSelected?.id}</span>

                    <button className=' text-4xl cursor-pointer' onClick={() => setModal({ show: false, room: null })}>X</button>
                </div>

                <div className='flex flex-col gap-1'>
                    <label htmlFor="name">Nome</label>
                    <input placeholder='Nome' id='name' className=' rounded-sm p-1 bg-white' type="text" value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })} />
                </div>
                <div className='flex flex-col gap-1'>
                    <label htmlFor="start_date">Data arrivo</label>
                    <input placeholder='Data arrivo' id='start_date' className=' rounded-sm p-1 bg-white' type="date"
                        value={formData.start_date}
                        onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                    />
                </div>
                <div className='flex flex-col gap-1'>
                    <label htmlFor="end_date">Data partenza</label>
                    <input placeholder='Data partenza' id='end_date' className=' rounded-sm p-1 bg-white' type="date"
                        value={formData.end_date}
                        onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                    />
                </div>
                <div className='flex  gap-2'>
                    <input placeholder='Data partenza' id='isTeamLeader' className=' rounded-sm p-1 bg-white' type="checkbox"
                        checked={formData.isTeamLeader}
                        onChange={e => {

                            setFormData({ ...formData, isTeamLeader: e.target.checked })
                        }}
                    />
                    <label htmlFor="isTeamLeader">Capo squadra</label>
                </div>
                <div className='flex flex-col gap-1'>
                    <label htmlFor="notes">Note</label>
                    <textarea placeholder='Note' id='notes' className=' rounded-sm p-1 bg-white' value={formData.notes}
                        onChange={e => setFormData({ ...formData, notes: e.target.value })} />
                </div>
                <button type='button' className=' text-2xl cursor-pointer bg-amber-500 hover:bg-amber-700  font-bold py-2 px-4 rounded-full' onClick={() => {
                    addBooking()
                    setModal({ show: false, room: null })
                }}>Salva</button>
            </div>}
            {modalEdit.show && <div className=' fixed top-1/2 left-1/2 flex flex-col gap-4 w-1/4  p-4 rounded-2xl -translate-x-1/2 -translate-y-1/2 bg-amber-100'>
                <div className='flex justify-between'>

                    <span className='text-4xl'>{roomSelected?.id}</span>

                    <button className=' text-4xl cursor-pointer' onClick={() => setModalEdit({ show: false, room: null })}>X</button>
                </div>

                <div className='flex flex-col gap-1'>
                    <label htmlFor="name">Nome</label>
                    <input placeholder='Nome' id='name' className=' rounded-sm p-1 bg-white' type="text" value={formDataEdit.name}
                        onChange={e => setFormDataEdit({ ...formDataEdit, name: e.target.value })} />
                </div>
                <div className='flex flex-col gap-1'>
                    <label htmlFor="start_date">Data arrivo</label>
                    <input placeholder='Data arrivo' id='start_date' className=' rounded-sm p-1 bg-white' type="date"
                        value={formDataEdit.start_date}
                        onChange={e => setFormDataEdit({ ...formDataEdit, start_date: e.target.value })}
                    />
                </div>
                <div className='flex flex-col gap-1'>
                    <label htmlFor="start_date">Data partenza</label>
                    <input placeholder='Data partenza' id='end_date' className=' rounded-sm p-1 bg-white' type="date"
                        value={formDataEdit.end_date}
                        onChange={e => setFormDataEdit({ ...formDataEdit, end_date: e.target.value })}
                    />
                </div>
                <div className='flex  gap-2'>
                    <input placeholder='Data partenza' id='isTeamLeader' className=' rounded-sm p-1 bg-white' type="checkbox"
                        checked={formDataEdit.isTeamLeader}
                        onChange={e => {

                            setFormDataEdit({ ...formDataEdit, isTeamLeader: e.target.checked })
                        }}
                    />
                    <label htmlFor="isTeamLeader">Capo squadra</label>
                </div>
                <div className='flex flex-col gap-1'>
                    <label htmlFor="notes">Note</label>
                    <textarea placeholder='Note' id='notes' className=' rounded-sm p-1 bg-white' value={formDataEdit.notes}
                        onChange={e => setFormDataEdit({ ...formDataEdit, notes: e.target.value })} />
                </div>
                <button className=' text-2xl cursor-pointer bg-amber-500 hover:bg-amber-700  font-bold py-2 px-4 rounded-full' type='button' onClick={() => {
                    editBooking(roomSelected.letter, roomSelected.room.id)
                    setModalEdit({ show: false, room: null })
                }}>Salva</button>
            </div>}

        </div>
    )
}

export default Rooms