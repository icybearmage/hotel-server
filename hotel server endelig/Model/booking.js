import { supabase } from "../config.js";

async function getBookings(req) {
  if (req.query.attribut === undefined) {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        gæst (*),
        værelse (
          *,
          værelse_type (*)
        )
      `)
      .order('booking_id', { ascending: false });
    if (error) {
      console.log(error);
      throw error;
    }
    return data;
  }
  else {
    let attribut = JSON.parse(req.query.attribut);
    const navn = Object.keys(attribut)[0];
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        gæst (*),
        værelse (
          *,
          værelse_type (*)
        )
      `)
      .eq(navn, attribut[navn]);
    if (error) {
      console.log(error);
      throw error;
    }
    return data;
  }
}

async function createRoom(room) {
  const { data, error } = await supabase
    .from('værelse')
    .insert({
      værelse_nummer: room.værelse_nummer,
      type_id: room.type_id,
      booked: false
    })
    .select();

  if (error) throw error;
  return data;
}

async function getRooms() {
  const { data, error } = await supabase
    .from('værelse')
    .select(`
      *,
      værelse_type (*)
    `)
    .eq('booked', false);

  if (error) {
    console.log(error);
    throw error;
  }

  return data;
}

async function checkOutBooking(booking) {
  const { data, error } = await supabase
    .from('bookings')
    .update({ status: 'checked_out' })
    .eq('booking_id', booking.booking_id)
    .select();
  if (error) {
    console.log(error);
    throw error;
  }
  // Update room availability
  if (data && data.length > 0) {
    await supabase
      .from('værelse')
      .update({ booked: false })
      .eq('værelse_id', data[0].værelse_id);
  }
  return data;
}

async function createBooking(booking) {

  // 1. Tjek om værelset allerede er booket i perioden
  const { data: conflicts, error: conflictError } = await supabase
    .from('bookings')
    .select('booking_id')
    .eq('værelse_id', booking.værelse_id)
    .lt('check_in_dato', booking.check_out_dato)
    .gt('check_out_dato', booking.check_in_dato);

  if (conflictError) throw conflictError;

  if (conflicts.length > 0) {
    throw new Error("Værelset er allerede booket i denne periode");
  }

  // 2. Hvis ingen konflikter → opret booking
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      værelse_id: booking.værelse_id,
      gæst_id: booking.gæst_id,
      check_in_dato: booking.check_in_dato,
      check_out_dato: booking.check_out_dato,
      total_pris: booking.total_pris,
      status: 'active'
    })
    .select();

  if (error) throw error;

  return data;

}


async function createGuest(guest) {
  const { data, error } = await supabase
    .from('gæst')
    .insert({
      første_navn: guest.første_navn,
      efter_navn: guest.efter_navn,
      email: guest.email,
      telefon_nummer: guest.telefon_nummer
    })
    .select();
  if (error) {
    console.log(error);
    throw error;
  }
  return data;
}

async function getRoomTypes() {
  const { data, error } = await supabase
    .from('værelse_type')
    .select();
  if (error) {
    console.log(error);
    throw error;
  }
  return data;
}

async function getBookingsByRoomType() {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      gæst (*),
      værelse (
        *,
        værelse_type (*)
      )
    `);

  if (error) {
    console.log(error);
    throw error;
  }

  return data;
}


export { createRoom,getBookings, getRooms, checkOutBooking, createBooking, createGuest, getRoomTypes, getBookingsByRoomType };