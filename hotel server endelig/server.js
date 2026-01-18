process.on('uncaughtException', err => {
  console.error('Uncaught Exception:', err);
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
// projektet bruger modulerne express, supabase samt dotenv til projekt-nøgle
// dette er serverside-programmets entry-point
import express from 'express';
const app = express();
const port = process.env.PORT || 3001;

// kun til logging af request 
app.use((req, res, next) => {
  console.log('Info om request: ', req.method, req.originalUrl, req.query, req.body);
    // original-url giver en underlig streng, da get-dataen er url-indkodet
  next(); // next() gør at næste middleware aktiveres
});

// server statiske filer fra mappen public (også billedfilerne)
app.use(express.static('public'));

// Middleware til at parse JSON‐body fra klient-request til ordinært js-objekt
// Skal ligge før opsætningen af diverse routes, og
// på klientsiden skal 
app.use(express.json());

// Sæt bookings-ruten op, al routing i forhold til Booking-entitet
// samlet i et booking-router-modul - fx get, get-noget-specifikt, post osv.
import bookingRouter from './controller/bookingController.js';

// brug router-modulet bookingRouter, hvis klient-url via fetch-kald er /bookings
app.use('/bookings', bookingRouter);
// app.use - alle request-typer, ikke kun GET, som i app.get

app.listen(port, () => {
  console.log(`App kører på ${port}`);
});
