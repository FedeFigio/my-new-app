import { app, BrowserWindow, ipcMain } from "electron";
import path from "node:path";
import started from "electron-squirrel-startup";
import fs from "node:fs";

import Store from "electron-store";

function reloadStore(store, key, defaultValue) {
  const filePath = store.path;
  if (fs.existsSync(filePath)) {
    try {
      const raw = fs.readFileSync(filePath, "utf8");
      return raw ? JSON.parse(raw) : defaultValue;
    } catch (err) {
      console.error("Errore nel parsing JSON:", err);
    }
  }
  return store.get(key, defaultValue);
}
// const dataPath = path.join(path.dirname(app.getPath("exe")), "data");//SVILUPPO
const dataPath = path.join(app.getAppPath(), "..", "data"); //DEV

const roomsStore = new Store({
  cwd: dataPath,
  name: "rooms",
});

ipcMain.handle("store-get-rooms", async () => {
  // reloadStore(roomsStore, "rooms", {});

  return roomsStore.get("rooms", {});
});

ipcMain.handle("store-update-room", async (_, room) => {
  const rooms = roomsStore.get("rooms", []);
  const index = rooms.findIndex((r) => r.id === room.id);
  rooms[index] = room;
  roomsStore.set("rooms", rooms);
});

const bookingsStore = new Store({
  cwd: dataPath,
  name: "bookings",
});

ipcMain.handle("store-get-bookings", async () => {
  return bookingsStore.get("bookings", []);
});

ipcMain.handle("store-add-booking", async (_, booking, letter) => {
  const bookings = bookingsStore.get("bookings", []);

  bookings.push(booking);

  bookingsStore.set("bookings", bookings);

  const rooms = roomsStore.get("rooms", {});
  const roomIndex = rooms[letter].findIndex((r) => r.id === booking.roomId);

  const room = rooms[letter][roomIndex];
  room.currentBookings.push(booking.id);

  rooms[letter][roomIndex] = room;
  roomsStore.set("rooms", rooms);
  reloadStore(bookingsStore, "bookings", []);
  reloadStore(roomsStore, "rooms", {});
  return booking;
});

ipcMain.handle("store-get-bookings-for-room", async (_, bookingsIds) => {
  const bookings = bookingsStore.get("bookings", []);
  const rooms = roomsStore.get("rooms", []);
  
  let result = [];
  
  bookingsIds?.forEach((bookingId) => {
    const booking = bookings.find((b) => b.id === bookingId);
    
    if (booking) {
      result.push(booking);
    }
  });

  return result;
});
ipcMain.handle("store-edit-booking", async (_, letter,roomId, bookingId,data) => {
  const bookings = bookingsStore.get("bookings", []);
  const rooms = roomsStore.get("rooms", []);
const bookingIndex = bookings.findIndex((b) => b.id === bookingId);
// Update booking details as needed
bookings[bookingIndex] = data 
bookingsStore.set("bookings", bookings);



reloadStore(bookingsStore, "bookings", []);
reloadStore(roomsStore, "rooms", {});

});
ipcMain.handle("store-delete-booking", async (_, letter,roomId, bookingId,) => {
  const bookings = bookingsStore.get("bookings", []);
  const rooms = roomsStore.get("rooms", {});
const bookingIndex = bookings.findIndex((b) => b.id === bookingId);
bookings.splice(bookingIndex, 1);
bookingsStore.set("bookings", bookings);
const roomIndex = rooms[letter].findIndex((r) => r.id === roomId);

const room = rooms[letter][roomIndex];
const bookingIdIndex = room.currentBookings.indexOf(bookingId);
room.currentBookings.splice(bookingIdIndex, 1);
rooms[letter][roomIndex] = room;
roomsStore.set("rooms", rooms);

reloadStore(bookingsStore, "bookings", []);

});
ipcMain.handle("store-done-booking", async (_, letter,roomId, bookingId,) => {
    const rooms = roomsStore.get("rooms", {});

  const roomIndex = rooms[letter].findIndex((r) => r.id === roomId);
  
const room = rooms[letter][roomIndex];
const bookingIdIndex = room.currentBookings.indexOf(bookingId);
room.currentBookings.splice(bookingIdIndex, 1);
rooms[letter][roomIndex] = room;
roomsStore.set("rooms", rooms);
reloadStore(roomsStore, "rooms", {});
});

ipcMain.handle("store-search-bookings", async (_, filters) => {
  const { name, date, roomId, isTeamLeader } = filters; 
  const bookings = bookingsStore.get("bookings", []);

  let result = bookings;

  // FILTRO PER NOME
  if (name && name.trim() !== "") {
    result = result.filter(b =>
      b.name.toLowerCase().includes(name.toLowerCase())
    );
  }

  // FILTRO PER DATA (YYYY-MM-DD) → dentro range
  if (date) {
    result = result.filter(b => {
      return (
        date >= b.start_date &&
        date <= b.end_date
      );
    });
  }

  // FILTRO PER STANZA
  if (roomId && roomId.trim() !== "") {
    result = result.filter(b => b.roomId.toLowerCase() === roomId.toLowerCase());
  }
  
  // FILTRO PER TEAMLEADER
    if (isTeamLeader === "true") {
    result = result.filter(b => b.isTeamLeader === true);
  }

  return result;
});


// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

const createWindow = () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`)
    );
  }

  // Open the DevTools.
  // mainWindow.webContents.openDevTools();
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  createWindow();

  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
