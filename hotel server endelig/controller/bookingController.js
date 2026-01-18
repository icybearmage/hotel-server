// indlæs express-modulet i objekt, kaldet express
import express from 'express';
// indlæs getBookings-funktion fra booking.js i Model-mappen 
import { createRoom,getBookings, getBookingsByRoomType, checkOutBooking, createBooking, createGuest, getRooms } from '../Model/booking.js';

// router-objekt gemmer på alle router-stierne nedenfor
const bookingRouter = express.Router(); // indtil videre kun to routes!
// det organiserer routes eller endpoints specifikt i forhold til 'bookings'

// håndterer GET-forespørgsel på bookings specifikt (se i Model-mappen)
// asynkront, da getBookings laver opkald til Supabase, cloudtjeneste
bookingRouter.get('/', async (req, res) => {
  try {
    const bookings = await getBookings(req);  // find funktionen i booking.js i Model
    res.json(bookings);  // send til klient i json-format
  } catch (err) {
    console.log(err);
  }
});

bookingRouter.post('/room', async (req, res) => {
  try {
    const newRoom = await createRoom(req.body);
    res.json(newRoom);
  } catch (err) {
    console.log(err);
  }
});

// routing videre til /byRoomType
bookingRouter.get('/byRoomType', async (req, res) => {
  try {
    const bookings = await getBookingsByRoomType();  // find funktionen i booking.js i Model
    // if (bookings.length === 2) {
    //   const testObjekt = { test: "2 bookings med single" };
    //   res.json(testObjekt);
    // }
    // else
      res.json(bookings);  // lav js-arrayet med rækker fra db om til json og send til klient
  } catch (err) {
    console.log(err);
  }
});

bookingRouter.post('/checkOut', async (req, res) => {
  try{
    const checkedOutBooking = await checkOutBooking(req.body)
    res.json(checkedOutBooking);
  } catch (err) {
    console.log(err); 
  }});

bookingRouter.post('/', async (req, res) => {
  try {
    const data = await createBooking(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(409).json({ message: err.message });
  }
});



bookingRouter.get('/rooms', async (req, res) => {
  try {
    const rooms = await getRooms();
    res.json(rooms);
  } catch (err) {
    console.log(err);
  }
});

bookingRouter.post('/guest', async (req, res) => {
  try {
    const newGuest = await createGuest(req.body);
    res.json(newGuest);
  } catch (err) {
    console.log(err);
  }
});

// eksporter router-objektet - gør det muligt at importe/kalde require på
export default bookingRouter;