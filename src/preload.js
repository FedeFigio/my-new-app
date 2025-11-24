const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electron", {
  roomsStore: {
    getRooms: () => ipcRenderer.invoke("store-get-rooms"),
    updateRoom: (room) => ipcRenderer.invoke("store-update-room"),
  },

  bookingsStore: {
    getBookings: () => ipcRenderer.invoke("store-get-bookings"),
    getBookingsForRoom: (bookingsIds) =>
      ipcRenderer.invoke("store-get-bookings-for-room", bookingsIds),
    addBooking: (booking, section, roomId) =>
      ipcRenderer.invoke("store-add-booking", booking, section),
    editBooking: (letter, roomId, bookingId, data) =>
      ipcRenderer.invoke("store-edit-booking", letter, roomId, bookingId, data),
    deleteBooking: (letter, roomId, bookingId) =>
      ipcRenderer.invoke("store-delete-booking", letter, roomId, bookingId),
    doneBooking: (letter, roomId, bookingId) =>
      ipcRenderer.invoke("store-done-booking", letter, roomId, bookingId),
    searchBookings: (filters) =>
      ipcRenderer.invoke("store-search-bookings", filters),
  },
});
