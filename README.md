# Wedding Invitation

Animated online wedding invitation with RSVP. Guests open the link, see the event details and countdown, open the venue on the map and confirm whether they can attend; each answer arrives instantly in Telegram.

> 🇺🇿 RSVP'li onlayn to'y taklifnomasi: tadbir ma'lumotlari, ortga sanoq, xarita va mehmon javobi Telegram'ga keladi.

## Features

- Event details, schedule and live countdown
- Google Maps link to the venue
- RSVP form → notification to Telegram chats
- Mobile-first, animated UI

## Tech stack

React · TypeScript · Vite · Tailwind CSS · shadcn/ui (Radix) · designed in Figma ([original design](https://www.figma.com/design/gu83BwNTv2llAM7Qpqik0j/Design-Invitation-Template))

## Run locally

```bash
npm install
cp .env.example .env   # add the bot token
npm run dev
```

Deployed on Vercel (`vercel.json`, output in `dist/`).

> ⚠️ `VITE_` variables end up in the client bundle. To keep the bot token private in production, send RSVPs through a serverless function instead.
