const media = (file) => `/media/${file}`;

const usedPhotoIds = new Set();

function photoId(file) {
  const stem = file.split("/").pop().replace(/\.[^.]+$/, "") || "photo";
  let id = stem;
  let suffix = 2;
  while (usedPhotoIds.has(id)) {
    id = `${stem}-${suffix}`;
    suffix += 1;
  }
  usedPhotoIds.add(id);
  return id;
}

const rooms = [
  {
    name: "Living room 1",
    amenities: "Sofa · Air conditioning · Ceiling fan · TV",
    photos: [
      "images/a9831aeb-f441-44f5-a38f-4cf54e3f0fcf.jpeg",
      "images/a45feaa2-b607-4092-83ac-5fd4b2894959.jpeg",
      "images/f1da1c3d-0d10-481e-9b63-c71f9073f30b.jpeg",
    ],
  },
  {
    name: "Living room 2",
    amenities: "Ceiling fan · Hot tub",
    photos: [
      "images/090d8b0b-b539-42c0-84f8-e1fb0cdf9a93.jpeg",
      "images/9be71047-fc52-438a-9270-75cb470f6752.jpeg",
      "images/f6de1663-4e9c-4414-b63b-29a154a92ee1.jpeg",
      "images/2367476f-11c4-4a14-a7c6-267be62c1d59.jpeg",
      "images/34529829-a971-44d3-ac2f-90ea3678a34d.jpeg",
      "images/153aa732-4935-48b8-a6fe-b469b6af5efc.jpeg",
      "images/3c6e6809-1bb1-47a6-8e24-aff593e1c28f.jpeg",
    ],
  },
  {
    name: "Full kitchen",
    amenities: "Freezer · Fridge · Blender · Cooker · Cooking basics · Kettle · Microwave · Toaster · Wine glasses · Coffee · Crockery and cutlery",
    photos: [
      "images/56c44812-52c0-4481-90d8-101ec1f34c7a.jpeg",
      "images/ddc853d7-e658-405c-bedc-8f31106c447e.jpeg",
    ],
  },
  {
    name: "Bedroom",
    amenities: "Double bed · Air conditioning · Bed linen · Ceiling fan · Clothes storage · Cot · Hangers · Iron · Room-darkening blinds · Cleaning available during stay · Cleaning products · Long-term stays allowed · Private entrance · Wifi",
    photos: [
      "images/67c61c6f-6260-4809-9510-0360e58a345d.jpeg",
      "images/1c827136-4a85-4fe0-8e69-3fd8ea19bb17.jpeg",
      "images/0622ab42-b851-4d55-9d9f-df3143bc5909.jpeg",
      "images/a74e3c0b-3188-4442-9146-1cd4d6ea45df.jpeg",
      "images/48a8ffbc-fbf7-4f84-bc29-ee400da3f08b.jpeg",
      "images/3cf31697-f3f3-4c60-82c4-029acb119ae4.jpeg",
    ],
  },
  {
    name: "Full bathroom",
    amenities: "Hairdryer · Hot water · Shampoo · Shower gel",
    photos: ["images/97c78f8a-5090-4663-aebc-ba4e13b47092.jpeg"],
  },
  {
    name: "Gym",
    amenities: "Air conditioning · Gym · Exercise equipment · Ceiling fan",
    photos: [
      "images/9aa8e65f-94ac-4ba0-9a10-9ec91e536d22.jpeg",
      "images/246bd88d-4dd6-4117-a401-02a36ebfcf16.jpeg",
      "images/4fede77d-7a71-446f-89e3-263af937f3fa.jpeg",
      "images/79f59adb-5a5f-4d6c-8109-1f01f4ca0d03.jpeg",
      "images/f19d8c0a-1d88-42a4-9218-686d4f0db7e4.jpeg",
    ],
  },
  {
    name: "Exterior",
    amenities: "",
    photos: [
      "images/23ea6621-6f74-4baa-acea-2fd03e312b41.jpeg",
      "images/5adfdf3e-d497-4efc-ab8c-fc559dab311e.jpeg",
      "images/608748cd-6ee7-4a71-88a2-ba79d3ddba5a.jpeg",
      "images/5b856fde-a393-41bf-b373-c9d02e64221f.jpeg",
      "images/c904e1ab-a39d-4ef0-bdea-8c0bd16b9e3d.jpeg",
      "images/42befad7-fb29-473d-91db-b03e7a544d1d.jpeg",
    ],
  },
  {
    name: "Pool",
    amenities: "Pool",
    photos: [
      "images/fc02f48f-a937-42c5-895d-f9cc3113d6ca.jpeg",
      "images/929545d3-e241-46c0-8a70-c24531ce7b54.jpeg",
      "images/8eb65a8b-e795-4870-b141-6f63b1be24ae.jpeg",
    ],
  },
  {
    name: "Additional photos",
    amenities: "",
    photos: [
      "images/70325367-cbae-4993-b560-18cd3f6edd53.jpeg",
      "images/cc7a56bd-242c-498a-9aef-0cffac619e54.jpeg",
      "images/30ad93b2-293f-494d-b645-626303c6cb93.jpeg",
      "images/9642a60d-e9de-4e1a-89c2-9ebd230f4a74.jpeg",
      "images/b6599f26-d65c-4df0-baf2-ef18c82a86a3.jpeg",
      "images/dc01fd46-b119-48d3-a43b-f6c093e26eca.jpeg",
      "images/fe37b80e-da8a-4225-b27b-dfbb5d763c01.jpeg",
      "images/3c90338e-86b4-423f-aae1-279e0ccc3a18.jpeg",
      "images/862d936c-0f34-4e50-af87-b519e2781d19.jpeg",
      "images/79addceb-8c2d-419b-80ff-e29af426a94c.jpeg",
    ],
  },
];

const photos = [];
rooms.forEach((room, roomIndex) => {
  room.photos.forEach((file, photoIndex) => {
    photos.push({
      id: photoId(file),
      src: media(file),
      room: room.name,
      roomIndex,
      photoIndex,
      alt: `Romantic Jacuzzi 1BHK Candolim | Mirashya UG10 image ${photos.length + 1}`,
    });
  });
});

const heroFiles = [
  "images/2367476f-11c4-4a14-a7c6-267be62c1d59.jpeg",
  "images/090d8b0b-b539-42c0-84f8-e1fb0cdf9a93.jpeg",
  "images/9be71047-fc52-438a-9270-75cb470f6752.jpeg",
  "images/67c61c6f-6260-4809-9510-0360e58a345d.jpeg",
  "images/c904e1ab-a39d-4ef0-bdea-8c0bd16b9e3d.jpeg",
];

export const listing = {
  id: "mirashya-ug10",
  title: "Romantic Jacuzzi 1BHK Candolim | Mirashya UG10",
  propertyType: "Entire serviced apartment in Candolim, India",
  capacity: { guests: 3, bedrooms: 1, beds: 1, bathrooms: 1 },
  pricing: {
    currency: "INR",
    nightlyRate: 5699.8,
    defaultCheckIn: "2026-10-18",
    defaultCheckOut: "2026-10-23",
  },
  rating: 4.95,
  reviewCount: 19,
  guestFavourite: {
    label: "Guest favourite",
    summary: "One of the most loved homes on Airbnb, according to guests",
    detail: "This home is a guest favourite based on ratings, reviews and reliability",
  },
  hero: heroFiles.map((file, index) => {
    const src = media(file);
    const match = photos.find((photo) => photo.src === src);
    return {
      id: match?.id,
      src,
      alt: `Romantic Jacuzzi 1BHK Candolim | Mirashya UG10 image ${index + 1}`,
      photoIndex: match ? photos.indexOf(match) : 0,
    };
  }),
  rooms: rooms.map((room) => ({
    name: room.name,
    amenities: room.amenities,
    cover: media(room.photos[0]),
  })),
  photos,
  highlights: [
    {
      icon: "outdoor",
      title: "Outdoor entertainment",
      text: "The pool and alfresco dining are great for summer trips.",
    },
    {
      icon: "cool",
      title: "Designed for staying cool",
      text: "Beat the heat with the A/C and ceiling fan.",
    },
    {
      icon: "checkin",
      title: "Self check-in",
      text: "You can check in with the building staff.",
    },
  ],
  description:
    "🌴 Plan Your Relaxing Holiday at Amor De Goa by Mirashya Homes! ✨ Stay in this cozy 1BHK in the heart of Candolim, featuring a private jacuzzi 🛁 for the perfect unwind. Enjoy high-speed WiFi 💻, Smart TV 📺, pet-friendly comfort 🐾, and stylish interiors. Just minutes from Candolim Beach 🏖️, popular cafés, restaurants, and nightlife 🍹, it’s ideal for couples seeking romance, relaxation, and a touch of luxury in North Goa. ❤️🌴",
  sleeping: [
    { title: "Bedroom", detail: "1 double bed", image: media("images/67c61c6f-6260-4809-9510-0360e58a345d.jpeg") },
    { title: "Living room", detail: "1 sofa", image: media("images/a9831aeb-f441-44f5-a38f-4cf54e3f0fcf.jpeg") },
  ],
  previewAmenities: [
    { icon: "kitchen", label: "Kitchen" },
    { icon: "wifi", label: "Wifi" },
    { icon: "workspace", label: "Dedicated workspace" },
    { icon: "parking", label: "Free parking on premises" },
    { icon: "pool", label: "Pool" },
    { icon: "hottub", label: "Hot tub" },
    { icon: "pets", label: "Pets allowed" },
    { icon: "camera", label: "Exterior security cameras on property" },
    { icon: "co", label: "Carbon monoxide alarm" },
    { icon: "smoke", label: "Smoke alarm" },
  ],
  amenityGroups: [
    { title: "Bathroom", items: [
      { icon: "hairdryer", label: "Hairdryer" },
      { icon: "cleaning", label: "Cleaning products" },
      { icon: "shampoo", label: "Shampoo" },
      { icon: "hotwater", label: "Hot water" },
      { icon: "shower", label: "Shower gel" },
    ]},
    { title: "Bedroom and laundry", items: [
      { icon: "washer", label: "Washing machine" },
      { icon: "hangers", label: "Hangers" },
      { icon: "linen", label: "Bed linen" },
      { icon: "blinds", label: "Room-darkening blinds" },
      { icon: "iron", label: "Iron" },
      { icon: "storage", label: "Clothes storage" },
      { icon: "cot", label: "Cot" },
    ]},
    { title: "Entertainment", items: [{ icon: "tv", label: "TV" }] },
    { title: "Family", items: [{ icon: "cot", label: "Cot" }] },
    { title: "Heating and cooling", items: [
      { icon: "ac", label: "Air conditioning" },
      { icon: "fan", label: "Ceiling fan" },
    ]},
    { title: "Home safety", items: [
      { icon: "camera", label: "Exterior security cameras on property" },
      { icon: "co", label: "Carbon monoxide alarm" },
      { icon: "smoke", label: "Smoke alarm" },
    ]},
    { title: "Internet and office", items: [
      { icon: "wifi", label: "Wifi" },
      { icon: "workspace", label: "Dedicated workspace" },
    ]},
    { title: "Kitchen and dining", items: [
      { icon: "kitchen", label: "Kitchen" },
      { icon: "fridge", label: "Fridge" },
      { icon: "freezer", label: "Freezer" },
      { icon: "microwave", label: "Microwave" },
      { icon: "cooking", label: "Cooking basics" },
      { icon: "cutlery", label: "Crockery and cutlery" },
      { icon: "kettle", label: "Kettle" },
      { icon: "coffee", label: "Coffee" },
      { icon: "wine", label: "Wine glasses" },
      { icon: "toaster", label: "Toaster" },
      { icon: "blender", label: "Blender" },
      { icon: "cooker", label: "Cooker" },
    ]},
    { title: "Location features", items: [{ icon: "entrance", label: "Private entrance" }] },
    { title: "Outdoor", items: [
      { icon: "patio", label: "Patio or balcony" },
      { icon: "dining", label: "Outdoor dining area" },
    ]},
    { title: "Parking and facilities", items: [
      { icon: "parking", label: "Free parking on premises" },
      { icon: "pool", label: "Pool" },
      { icon: "hottub", label: "Hot tub" },
      { icon: "gym", label: "Gym" },
    ]},
    { title: "Services", items: [
      { icon: "pets", label: "Pets allowed" },
      { icon: "cleaning", label: "Cleaning available during stay" },
      { icon: "longstay", label: "Long-term stays allowed" },
      { icon: "checkin", label: "Self check-in" },
    ]},
  ],
  ratingBreakdown: {
    distribution: [
      { stars: 5, count: 18 },
      { stars: 4, count: 1 },
      { stars: 3, count: 0 },
      { stars: 2, count: 0 },
      { stars: 1, count: 0 },
    ],
    categories: [
      { icon: "cleanliness", label: "Cleanliness", score: 5.0 },
      { icon: "accuracy", label: "Accuracy", score: 5.0 },
      { icon: "checkin", label: "Check-in", score: 5.0 },
      { icon: "communication", label: "Communication", score: 5.0 },
      { icon: "location", label: "Location", score: 4.8 },
      { icon: "value", label: "Value", score: 4.8 },
    ],
    tags: [
      { icon: media("images/chips/comfort.png"), label: "Comfort", count: 6 },
      { icon: media("images/chips/accuracy.png"), label: "Accuracy", count: 5 },
      { icon: media("images/chips/hot-tub.png"), label: "Hot tub", count: 5 },
      { icon: media("images/chips/condition.png"), label: "Condition", count: 4 },
      { icon: media("images/chips/hospitality.png"), label: "Hospitality", count: 8 },
      { icon: media("images/chips/cleanliness.png"), label: "Cleanliness", count: 4 },
      { icon: media("images/chips/amenities.png"), label: "Amenities", count: 2 },
      { icon: media("images/chips/decor.png"), label: "Decor", count: 2 },
      { icon: media("images/chips/indoor-spaces.png"), label: "Indoor spaces", count: 2 },
      { icon: media("images/chips/location.png"), label: "Location", count: 2 },
    ],
  },
  reviews: [
    {
      name: "Amit",
      initial: "A",
      color: "#E8D7C3",
      tenure: "2 months on Airbnb",
      when: "1 week ago",
      text: "Very helpful and responsive team. Safe and peaceful stay. loved everything about the property.",
    },
    {
      name: "Aheesh",
      avatar: media("images/avatars/rev1.jpeg"),
      tenure: "3 years on Airbnb",
      when: "2 weeks ago",
      text: "We had a wonderful stay. The apartment was clean, comfortable, and exactly as shown in the photos. The host was very responsive and helpful throughout our stay. We would definitely recommend this place and would love to stay here again.",
    },
    {
      name: "Samiksha",
      avatar: media("images/avatars/rev2.jpeg"),
      tenure: "8 months on Airbnb",
      when: "May 2026",
      text: "the host nitish was really great help",
    },
    {
      name: "Vedant",
      initial: "V",
      color: "#E3D4F2",
      tenure: "4 years on Airbnb",
      when: "May 2026",
      text: "We had an amazing stay at this property in Goa! The entire home was spotless and exceptionally well-maintained, making us feel comfortable from the moment we arrived. The cleanliness standards were truly impressive, with every corner of the house looking fresh and pristine.\n\nThe highlight of our stay was definitely the jacuzzi. It was clean, well-kept, and the perfect place to relax after a day of exploring Goa. It added a luxurious touch to our vacation and made our experience even more memorable.\n\nThe property was exactly as described, well-equipped, and offered a peaceful atmosphere. We would highly recommend this place to anyone looking for a comfortable, clean, and relaxing stay in Goa. Looking forward to visiting again!",
    },
    {
      name: "Vaibhav S",
      avatar: media("images/avatars/rev3.jpeg"),
      tenure: "3 years on Airbnb",
      when: "May 2026",
      text: "Great great experience living out there , can't expect more , will always look for it in the future and will recommend my friends too.",
    },
    {
      name: "Mohd",
      avatar: media("images/avatars/rev4.jpeg"),
      tenure: "5 years on Airbnb",
      when: "May 2026",
      text: "Great place. Exactly as described in the listing.",
    },
  ],
  location: {
    title: "Candolim, Goa, India",
    note: "Exact location will be provided after booking.",
    highlightTitle: "Neighbourhood highlights",
    highlight: "Located in the heart of Candolim, Amor de Goa offers a peaceful stay with easy access to beaches, cafés, and popular attractions.",
  },
  host: {
    name: "Mirashya Homes",
    avatar: media("images/avatars/host.jpeg"),
    role: "Host",
    years: 2,
    reviews: 1463,
    rating: 4.68,
    responseRate: "100%",
    responseTime: "Responds within an hour",
    facts: [
      { icon: "pin", text: "Born in the 80s" },
      { icon: "school", text: "Where I went to school: NICMAR GOA" },
    ],
    cohosts: [
      { name: "Sharath", avatar: media("images/avatars/co1.jpg") },
      { name: "Aman Dev Pahwa", avatar: media("images/avatars/co2.jpg") },
      { name: "Maria Karen Priyanka", avatar: media("images/avatars/co3.jpg") },
      { name: "Simran", avatar: media("images/avatars/rev5.jpeg") },
      { name: "Pallavi", avatar: media("images/avatars/rev1.jpeg") },
      { name: "Sanyukta", avatar: media("images/avatars/rev2.jpeg") },
      { name: "Shruti", initial: "S", color: "#F6C9D6" },
      { name: "Amisha", initial: "A", color: "#D5E4F7" },
    ],
  },
  policies: {
    cancellation: {
      title: "Cancellation policy",
      lines: [
        "Free cancellation before 17 October. Cancel before check-in on 18 October for a partial refund.",
        "Review this host’s full policy for details.",
      ],
    },
    rules: {
      title: "House rules",
      lines: ["Check-in after 2:00 pm", "Checkout before 11:00 am", "3 guests maximum"],
    },
    safety: {
      title: "Safety & property",
      lines: [
        "Carbon monoxide alarm not reported",
        "Smoke alarm not reported",
        "Exterior security cameras on property",
      ],
    },
  },
  nearby: [
    { title: "Beautiful Studio with a view to die for", price: 23600, rating: 4.91, image: media("images/similar/s1.jpeg") },
    { title: "NAQAB - 1bhk with private pool", price: 42218, rating: 4.95, image: media("images/similar/s2.jpeg") },
    { title: "Greentique Luxury Flat with plunge pool, Calangute", price: 44506, rating: 4.94, image: media("images/similar/s3.jpeg") },
    { title: "The Tropical Studio | 5 mins to Beach", price: 22824, rating: 4.96, image: media("images/similar/s4.jpeg") },
    { title: "Luxury Casa Bella 1BHK with plunge pool, Calangute", price: 39942, rating: 4.95, image: media("images/similar/s5.jpeg") },
    { title: "Kanso by Earthen Window | Jacuzzi | Terrace | Pool", price: 45648, rating: 5.0, image: media("images/similar/s6.jpeg") },
    { title: "Luxury Apt | Private Pool | 6 Mins from Beach", price: 48786, rating: 4.93, image: media("images/similar/s2.jpeg") },
    { title: "Serendipity Cottage - Calm Stay in Calangute-Baga.", price: 22824, rating: 4.92, image: media("images/similar/s4.jpeg") },
  ],
  assets: {
    searchHouse: media("images/ui/searchbar-house.png"),
    discount: media("images/ui/discount.svg"),
    laurelLeft: media("images/ui/laurel-left.png"),
    laurelRight: media("images/ui/laurel-right.png"),
  },
};

export const LISTING_ID = listing.id;
