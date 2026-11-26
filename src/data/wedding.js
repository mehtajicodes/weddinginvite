// ─────────────────────────────────────────────────────────────────────────────
//  ALL INVITATION CONTENT LIVES HERE. Edit this file to change names, dates,
//  places, photos and music. Names below are placeholders.
// ─────────────────────────────────────────────────────────────────────────────

// Photos: drop real photos into src/assets/photos/ and import them, e.g.
//   import p1 from '../assets/photos/1.jpg'
// then use { src: p1, caption: '…' }. Until then, illustrated placeholders
// (art keys from src/art/photos.js) are used.

// Music: put an MP3 at src/assets/song.mp3 and set
//   import song from '../assets/song.mp3'  →  music: { mp3: song, ... }
// With mp3 = null the invite shows a small "Our song" button that opens `youtube`.

export const WEDDING = {
  groom: {
    name: 'Aarav',
    fullName: 'Aarav Sharma',
    parents: 'Mr. Rajesh Sharma & Mrs. Sunita Sharma',
  },
  bride: {
    name: 'Ananya',
    fullName: 'Ananya Verma',
    parents: 'Mr. Suresh Verma & Mrs. Kavita Verma',
  },
  inviteLine: 'request the pleasure of your company as they begin their forever',
  closing: {
    headline: "We can't wait to celebrate with you",
    signoff: 'With love,',
    families: 'the Sharma & Verma families',
  },

  // Wedding day. `iso` is the moment of the pheras in local (IST) time — used by the countdown & calendar.
  date: {
    iso: '2027-02-13T19:30:00+05:30',
    dayName: 'Saturday',
    day: '13',
    month: 'February',
    year: '2027',
    pretty: 'Saturday, 13 February 2027',
    pheras: '7:30 PM',
  },

  venue: {
    name: 'Sheesh Bagh Palace Gardens',
    address: 'Amer Road, near Jal Mahal, Jaipur, Rajasthan 302002',
    mapsUrl: 'https://maps.google.com/?q=Jal+Mahal+Amer+Road+Jaipur',
  },

  // name | day & date | time | place | dress code | colour(s)
  functions: [
    {
      id: 'matapujan',
      name: 'Mata Pujan',
      date: 'Wednesday, 10 Feb 2027',
      time: '10:00 AM',
      place: 'Sharma Residence, C-Scheme, Jaipur',
      dress: 'Traditional',
      colorName: 'Beige',
      swatch: ['#e8d9bf', '#d6c09a'],
      scene: 'scene_matapujan',
      icon: 'icon_matapujan',
    },
    {
      id: 'haldi',
      name: 'Haldi',
      date: 'Thursday, 11 Feb 2027',
      time: '11:00 AM',
      place: 'Poolside Lawn, Sheesh Bagh',
      dress: 'Wear yellow',
      colorName: 'Yellow',
      swatch: ['#f6c945', '#f2a91e'],
      scene: 'scene_haldi',
      icon: 'icon_haldi',
    },
    {
      id: 'mehendi',
      name: 'Mehendi',
      date: 'Thursday, 11 Feb 2027',
      time: '4:00 PM',
      place: 'Garden Courtyard, Sheesh Bagh',
      dress: 'Wear green',
      colorName: 'Green',
      swatch: ['#7fb069', '#3f7d4a'],
      scene: 'scene_mehendi',
      icon: 'icon_mehendi',
    },
    {
      id: 'sangeet',
      name: 'Sangeet',
      date: 'Friday, 12 Feb 2027',
      time: '7:30 PM',
      place: 'Durbar Hall, Sheesh Bagh',
      dress: 'Indo-western',
      colorName: 'Purple & pink',
      swatch: ['#7b4fa0', '#e78fb3'],
      scene: 'scene_sangeet',
      icon: 'icon_sangeet',
    },
    {
      id: 'pheras',
      name: 'Baraat & Pheras',
      date: 'Saturday, 13 Feb 2027',
      time: 'Baraat 6:00 PM · Pheras 7:30 PM',
      place: 'Mandap Lawns, Sheesh Bagh',
      dress: 'Festive',
      colorName: 'Red & gold',
      swatch: ['#b3202f', '#d4af37'],
      scene: 'scene_pheras',
      icon: 'icon_pheras',
    },
  ],

  reception: {
    name: 'Grand Reception',
    date: 'Sunday, 14 Feb 2027',
    time: '7:30 PM onwards',
    place: 'The Crystal Ballroom, Sheesh Bagh',
    dress: 'Black tie / Indian formal',
  },

  // Photo #1 (index 0) is used as the soft blurred background on the first page.
  photos: [
    { art: 'photo_1', caption: 'Where it all began — a rainy evening in Jaipur' },
    { art: 'photo_2', caption: 'First trip together, Udaipur 2022' },
    { art: 'photo_3', caption: 'Chai, long talks and sunsets' },
    { art: 'photo_4', caption: 'The proposal under the stars' },
    { art: 'photo_5', caption: 'Roka day — two families, one heart' },
    { art: 'photo_6', caption: 'And now, forever begins' },
  ],

  music: {
    mp3: null, // e.g. import song from '../assets/song.mp3' and put `song` here
    youtube: 'https://www.youtube.com/results?search_query=din+shagna+da+wedding+song',
    label: 'Our song',
  },
}
