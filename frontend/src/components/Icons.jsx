const paths = {
  search: "M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm6-1 4 4",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-7.5-9h15M12 3c2.2 2.4 3.4 5.5 3.4 9S14.2 18.6 12 21c-2.2-2.4-3.4-5.5-3.4-9S9.8 5.4 12 3Z",
  menu: "M4 7h16M4 12h16M4 17h16",
  share: "M20.25 13.5v6.75a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5v-6.75M12 3v12M5.25 9.75 12 3l6.75 6.75",
  heart: "M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9Z",
  grid: "M4 4h4v4H4V4Zm6 0h4v4h-4V4Zm6 0h4v4h-4V4ZM4 10h4v4H4v-4Zm6 0h4v4h-4v-4Zm6 0h4v4h-4v-4ZM4 16h4v4H4v-4Zm6 0h4v4h-4v-4Zm6 0h4v4h-4v-4Z",
  back: "M15 5 8 12l7 7",
  close: "M6 6l12 12M18 6 6 18",
  chevron: "M6 9l6 6 6-6",
  chevronRight: "m9 6 6 6-6 6",
  star: "m12 3 2.4 5.2L20 9.1l-4 3.9.9 5.6L12 16.2 7.1 18.6 8 13 4 9.1l5.6-.9L12 3Z",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  flag: "M6 4v16M6 5h9l-1.5 3L15 11H6",
  pin: "M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z",
  school: "M3 10 12 5l9 5-9 5-9-5Zm4 3.2V17c1.6 1.2 3.7 2 5 2s3.4-.8 5-2v-3.8",
  calendar: "M6 5h12a2 2 0 0 1 2 2v11H4V7a2 2 0 0 1 2-2Zm0 0V3m12 2V3M4 10h16",
  key: "M7.5 14a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm4-4.5H21v2.2h-2.2V14h-2.2v-2.3H11.5",
  shield: "M12 3 5 6v6c0 4 3 6.5 7 8 4-1.5 7-4 7-8V6l-7-3Z",
  chat: "M5 16.5V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-4 3.5Z",
  tag: "M3 12 12 3h8v8L11 20 3 12Zm11.2-4.2h.01",
  spray: "M10 7h4V4h-4v3ZM8 9h8l1 11H7L8 9Z",
  check: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm-3.2-8.2 2.2 2.2 4.6-4.6",
  tick: "M5 12.5 9.5 17 19 7.5",
  map: "M4 7l5-2 6 2 5-2v12l-5 2-6-2-5 2V7Zm5 0v12m6-10v12",
  outdoor: "M4 18h16M7 18V9l5-4 5 4v9M10 18v-4h4v4",
  cool: "M12 3v18M5.5 6.5l13 11M18.5 6.5l-13 11M4 12h16",
  checkin: "M8 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h2M10 12h10m0 0-3-3m3 3-3 3",
  kitchen: "M6 4v16M10 4v6a3 3 0 0 1-3 3M14 4v7h4a2 2 0 0 0 2-2V4",
  wifi: "M5 10a10 10 0 0 1 14 0M8 13a6 6 0 0 1 8 0M12 17h.01",
  workspace: "M4 16V8h16v8M8 20h8M12 16v4",
  parking: "M4 17V7a2 2 0 0 1 2-2h8l4 4v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z",
  pool: "M3 15c1.5 1 2.5 1 4 0s2.5-1 4 0 2.5 1 4 0 2.5-1 4 0M3 19c1.5 1 2.5 1 4 0s2.5-1 4 0 2.5 1 4 0 2.5-1 4 0M8 5v6M8 8h3",
  hottub: "M7 11h10v5a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4v-5Zm2-3c0-1 .8-2 2-2M14 6c.6-.8 1-1.5 1-2",
  pets: "M8 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm8 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6 15a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm12 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12 20c3 0 5-2 5-4.2C17 13 14.5 12 12 12s-5 1-5 3.8C7 18 9 20 12 20Z",
  camera: "M4 8h3l1.5-2h7L17 8h3v10H4V8Zm8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  co: "M12 4v8m0 4h.01M6 20h12a2 2 0 0 0 2-2V8L12 4 4 8v10a2 2 0 0 0 2 2Z",
  smoke: "M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 0v3m-6 4h12",
  hairdryer: "M5 10h7a4 4 0 1 0 0-8H5v8Zm7-4h3v8l2 4",
  cleaning: "M8 4h8l-1 4H9L8 4Zm-1 4h10l-1 12H8L7 8Z",
  shampoo: "M9 8h6v12H9V8Zm1-4h4v4h-4V4Z",
  hotwater: "M8 15c0 3 1.8 5 4 5s4-2 4-5-4-6-4-6-4 3-4 6Z",
  shower: "M8 6h8M8 6V4m8 2v2M9 12v.01M12 13v.01M15 12v.01M10 16v.01M13 17v.01",
  washer: "M6 4h12v16H6V4Zm3 4h.01M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  hangers: "M12 7a2 2 0 1 0-2-2c0 1.5 2 2 2 2Zm0 0-7 6h14L12 7Z",
  linen: "M4 8h16v10H4V8Zm0 4h16M8 8V6m8 2V6",
  blinds: "M4 5h16M4 9h16M4 13h16M4 17h16M7 5v12",
  iron: "M4 16h14l2-6H8l-2 4H4v2Zm6-8V5",
  storage: "M4 6h16v4H4V6Zm0 8h16v4H4v-4Z",
  cot: "M4 18V8m16 10V8M4 12h16M7 12V9m10 3V9",
  tv: "M4 7h16v10H4V7Zm5 13h6",
  ac: "M4 8h16v6H4V8Zm4 10 2-4m4 4 2-4",
  fan: "M12 12a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4ZM12 4c2 2 2 4 0 6-2-2-2-4 0-6Zm0 10c2 2 2 4 0 6-2-2-2-4 0-6ZM4 12c2-2 4-2 6 0-2 2-4 2-6 0Zm10 0c2-2 4-2 6 0-2 2-4 2-6 0Z",
  fridge: "M8 3h8v18H8V3Zm0 7h8M11 6v2m0 6v3",
  freezer: "M7 4h10v16H7V4Zm0 6h10M10 8v.01M10 14v3",
  microwave: "M4 7h16v10H4V7Zm10 2v6",
  cooking: "M8 8h8M9 8c0 5-1 8-1 8h8s-1-3-1-8",
  cutlery: "M8 4v16M8 8c2 0 2-4 0-4m8 0v16m0-16c-2 2-2 4 0 4",
  kettle: "M8 10h7l1 8H8l-1-8Zm7 2h3M10 6c1-2 3-2 4 0",
  coffee: "M6 9h10v5a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V9Zm10 1h2a2 2 0 0 1 0 4h-2M8 4c.4 1 .4 1 0 2m3-2c.4 1 .4 1 0 2",
  wine: "M8 4h8l-1 6a3 3 0 0 1-6 0L8 4Zm4 9v6m-3 0h6",
  toaster: "M5 10h14v6H5v-6Zm2-3v3m10-3v3M7 16v2m10-2v2",
  blender: "M9 4h6l-1 8H10L9 4Zm-1 8h8v4a3 3 0 0 1-3 3h-2a3 3 0 0 1-3-3v-4Z",
  cooker: "M5 10h14v8H5v-8Zm3-6v4m8-4v4M8 14h.01M12 14h.01M16 14h.01",
  entrance: "M6 20V5h8l4 3v12H6Zm8 0v-6",
  patio: "M4 18h16M6 18V8l6-3 6 3v10M10 18v-5h4v5",
  dining: "M5 10h14M7 10v8m10-8v8M4 18h16M8 6h8",
  gym: "M6 10v4m12-4v4M4 12h2m12 0h2M8 9h8v6H8V9Z",
  longstay: "M6 5h12v14H6V5Zm3 4h6M9 12h6M9 15h4",
  keyboard: "M4 7h16v10H4V7Zm3 3h.01M8 13h8M12 10h.01M16 10h.01",
};

export function Icon({ name, filled = false, size = 16 }) {
  if (name === "logo") {
    return (
      <svg className="logo-mark" width="30" height="32" viewBox="0 0 32 34" aria-hidden="true">
        <path
          fill="#FF385C"
          d="M16 1.2c-1.15 0-2.2.5-2.95 1.35-.35-.2-.75-.32-1.18-.32-1.55 0-2.82 1.22-2.9 2.75-.04.4.04.78.2 1.12C7.3 7.3 6.1 9.3 6.1 11.55c0 3.55 2.9 6.45 6.45 6.45.55 0 1.08-.06 1.58-.18.62 1.55 2.12 2.63 3.87 2.63s3.25-1.08 3.87-2.63c.5.12 1.03.18 1.58.18 3.55 0 6.45-2.9 6.45-6.45 0-2.25-1.2-4.25-3.07-5.45.16-.34.24-.72.2-1.12-.08-1.53-1.35-2.75-2.9-2.75-.43 0-.83.12-1.18.32C18.2 1.7 17.15 1.2 16 1.2Z"
        />
      </svg>
    );
  }

  const d = paths[name] || paths.check;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={filled ? 0 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} fill={filled ? "currentColor" : "none"} />
    </svg>
  );
}

export function Logo() {
  return (
    <a className="logo" href="/" aria-label="Airbnb home">
      <img src="/media/logo.svg" alt="" />
    </a>
  );
}

export function Avatar({ person, size = 48 }) {
  if (person.avatar) {
    return <img className="avatar" src={person.avatar} alt="" style={{ width: size, height: size }} />;
  }
  return (
    <span className="avatar letter" style={{ width: size, height: size, background: person.color || "#eee" }} aria-hidden="true">
      {person.initial || person.name.slice(0, 1)}
    </span>
  );
}
