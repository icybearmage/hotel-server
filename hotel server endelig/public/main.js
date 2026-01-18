let roomsData = [];

// Hent ledige værelser fra backend ved load.
async function loadRooms() {
  const res = await fetch('/bookings/rooms');
  const rooms = await res.json();

  roomsData = rooms;

  const select = document.getElementById('roomSelect');
  select.innerHTML = "";

  rooms.forEach(room => {
    const option = document.createElement('option');
    option.value = room.værelse_id;
    option.textContent = `Værelse ${room.værelse_nummer} (${room.værelse_type.type_navn}) - ${room.værelse_type.pris} kr`;
    select.appendChild(option);
  });
}

//Udregner pris pr. nat og total pris baseret på valg.
function updateTotalPrice() {
  const roomId = document.getElementById('roomSelect').value;
  const checkIn = document.getElementById('checkIn').value;
  const checkOut = document.getElementById('checkOut').value;

  if (!roomId || !checkIn || !checkOut) return;

  const room = roomsData.find(r => r.værelse_id == roomId);
  const pricePerNight = room.værelse_type.pris;

  const start = new Date(checkIn);
  const end = new Date(checkOut);

  const nights = (end - start) / (1000 * 60 * 60 * 24);

  if (nights > 0) {
    document.getElementById('totalPrice').value = nights * pricePerNight;
  }
}

document.addEventListener('DOMContentLoaded', loadRooms);
document.getElementById('roomSelect').addEventListener('change', updateTotalPrice);
document.getElementById('checkIn').addEventListener('change', updateTotalPrice);
document.getElementById('checkOut').addEventListener('change', updateTotalPrice);

// Booking submit
const form = document.getElementById('bookingForm');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const firstName = document.getElementById('firstName').value;
  const lastName = document.getElementById('lastName').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  const roomId = document.getElementById('roomSelect').value;
  const checkIn = document.getElementById('checkIn').value;
  const checkOut = document.getElementById('checkOut').value;
  const totalPrice = document.getElementById('totalPrice').value;

  try {
    // 1. Opret gæst
    const guestRes = await fetch('/bookings/guest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        første_navn: firstName,
        efter_navn: lastName,
        email: email,
        telefon_nummer: phone
      })
    });

    const guestData = await guestRes.json();
    const guestId = guestData[0].gæst_id;

    // 2. Opret booking
    const bookingRes = await fetch('/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        værelse_id: roomId,
        gæst_id: guestId,
        check_in_dato: checkIn,
        check_out_dato: checkOut,
        total_pris: totalPrice
      })
    });

    

    const bookingData = await bookingRes.json();
    if (!bookingRes.ok) {
     alert(bookingData.message || "Booking mislykkedes");
     return;
    }
    console.log("Booking oprettet:", bookingData);
    alert("Booking oprettet!");
    form.reset();

  } catch (err) {
  console.error(err);
  alert(err.message || "Fejl ved oprettelse");
}
});
