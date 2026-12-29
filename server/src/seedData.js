import User from "./models/User.js";
import Property from "./models/Property.js";

const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=80`;

const agents = [
  { name: "Ayesha Khan", phone: "+92 300 1234567", email: "ayesha@estate.com" },
  { name: "Bilal Ahmed", phone: "+92 321 7654321", email: "bilal@estate.com" },
  { name: "Sara Malik", phone: "+92 333 1112223", email: "sara@estate.com" },
];

// Sample listings for demo purposes. Replace with real data from the admin panel.
const properties = [
  {
    title: "Modern Luxury Villa with Pool",
    type: "villa",
    city: "Islamabad",
    address: "F-7, Islamabad",
    price: 185000000,
    area: 6500,
    bedrooms: 6,
    bathrooms: 7,
    parking: 3,
    yearBuilt: 2023,
    featured: true,
    images: ["1512917774080-9991f1c4c750", "1600596542815-ffad4c1539a9", "1600607687939-ce8a6c25118c"],
    features: ["Swimming Pool", "Home Theater", "Smart Home", "Garden", "24/7 Security", "Servant Quarter"],
    location: { lat: 33.7215, lng: 73.0433 },
    description:
      "A stunning contemporary villa in the heart of F-7. Double-height ceilings, floor-to-ceiling glass, a private pool and landscaped gardens make this home perfect for luxury living and entertaining.",
  },
  {
    title: "Elegant Family House Near Park",
    type: "house",
    city: "Lahore",
    address: "DHA Phase 6, Lahore",
    price: 95000000,
    area: 4500,
    bedrooms: 5,
    bathrooms: 5,
    parking: 2,
    yearBuilt: 2021,
    featured: true,
    images: ["1564013799919-ab600027ffc6", "1568605114967-8130f3a36994", "1600585154340-be6161a56a0c"],
    features: ["Lawn", "Modular Kitchen", "Solar Panels", "Gated Community"],
    location: { lat: 31.4697, lng: 74.4093 },
    description:
      "Spacious double-unit family home facing a park, with a modern kitchen, large lounge and a beautiful lawn. Located in a secure and well-developed community.",
  },
  {
    title: "Sea-View Penthouse Apartment",
    type: "apartment",
    city: "Karachi",
    address: "Clifton Block 4, Karachi",
    price: 120000000,
    area: 3200,
    bedrooms: 4,
    bathrooms: 4,
    parking: 2,
    yearBuilt: 2022,
    featured: true,
    images: ["1545324418-cc1a3fa10c00", "1560448204-e02f11c3d0e2", "1502672260266-1c1ef2d93688"],
    features: ["Sea View", "Private Terrace", "Gym", "Concierge", "Backup Generator"],
    location: { lat: 24.8138, lng: 67.0299 },
    description:
      "A premium penthouse with panoramic sea views, a private terrace and top-tier building amenities including a gym and round-the-clock concierge.",
  },
  {
    title: "Contemporary 3-Bed Apartment",
    type: "apartment",
    city: "Islamabad",
    address: "Gulberg Greens, Islamabad",
    price: 38000000,
    area: 1800,
    bedrooms: 3,
    bathrooms: 3,
    parking: 1,
    yearBuilt: 2022,
    images: ["1560448204-e02f11c3d0e2", "1545324418-cc1a3fa10c00"],
    features: ["Lift", "Gym", "Central Heating", "Gated Community"],
    location: { lat: 33.6007, lng: 73.1218 },
    description:
      "Bright, well-planned apartment with open living space and premium finishes, close to shopping and schools.",
  },
  {
    title: "Corner House with Garden",
    type: "house",
    city: "Rawalpindi",
    address: "Bahria Town Phase 8, Rawalpindi",
    price: 52000000,
    area: 3000,
    bedrooms: 4,
    bathrooms: 4,
    parking: 2,
    yearBuilt: 2020,
    images: ["1580587771525-78b9dba3b914", "1600566753190-17f0baa2a6c3"],
    features: ["Corner Plot", "Garden", "Marble Flooring", "Gas & Electricity"],
    location: { lat: 33.5, lng: 73.1 },
    description:
      "A well-maintained corner house with a lush garden and generous living areas in a popular housing society.",
  },
  {
    title: "Designer Villa in Gated Community",
    type: "villa",
    city: "Lahore",
    address: "Bahria Orchard, Lahore",
    price: 78000000,
    area: 5200,
    bedrooms: 5,
    bathrooms: 6,
    parking: 3,
    yearBuilt: 2023,
    featured: true,
    images: ["1613490493576-7fde63acd811", "1605276374104-dee2a0ed3cd6", "1600607687939-ce8a6c25118c"],
    features: ["Private Pool", "Smart Locks", "Home Office", "Landscaped Garden"],
    location: { lat: 31.3, lng: 74.2 },
    description:
      "Architect-designed villa with clean lines, a private pool and a dedicated home office, inside a secure gated community.",
  },
  {
    title: "Prime Commercial Plaza Floor",
    type: "commercial",
    city: "Islamabad",
    address: "Blue Area, Islamabad",
    price: 140000000,
    area: 8000,
    bedrooms: 0,
    bathrooms: 4,
    parking: 10,
    yearBuilt: 2019,
    images: ["1486406146926-c627a92ad1ab", "1497366216548-37526070297c"],
    features: ["Prime Location", "Basement Parking", "Lift", "Fire Safety"],
    location: { lat: 33.7077, lng: 73.0551 },
    description:
      "A full commercial floor in a landmark Blue Area building. Ideal for corporate offices with excellent visibility and parking.",
  },
  {
    title: "Residential Plot 1 Kanal",
    type: "plot",
    city: "Lahore",
    address: "DHA Phase 9 Prism, Lahore",
    price: 42000000,
    area: 4500,
    bedrooms: 0,
    bathrooms: 0,
    parking: 0,
    images: ["1480074568708-e7b720bb3f09"],
    features: ["Corner", "Possession Ready", "Near Main Boulevard"],
    location: { lat: 31.43, lng: 74.38 },
    description:
      "A 1 kanal residential plot in a rapidly developing block, with possession available and all utilities nearby.",
  },
  {
    title: "Cozy Starter Home",
    type: "house",
    city: "Karachi",
    address: "Gulshan-e-Iqbal, Karachi",
    price: 24500000,
    area: 1500,
    bedrooms: 3,
    bathrooms: 2,
    parking: 1,
    yearBuilt: 2018,
    images: ["1568605114967-8130f3a36994", "1564013799919-ab600027ffc6"],
    features: ["Near Schools", "Gas Available", "Renovated"],
    location: { lat: 24.92, lng: 67.09 },
    description:
      "An affordable, renovated home ideal for first-time buyers, close to schools, markets and public transport.",
  },
  {
    title: "Luxury Studio Apartment",
    type: "apartment",
    city: "Lahore",
    address: "Gulberg III, Lahore",
    price: 21000000,
    area: 750,
    bedrooms: 1,
    bathrooms: 1,
    parking: 1,
    yearBuilt: 2024,
    images: ["1502672260266-1c1ef2d93688", "1560448204-e02f11c3d0e2"],
    features: ["Furnished", "Rooftop Lounge", "Gym", "High ROI"],
    location: { lat: 31.5, lng: 74.35 },
    description: "A fully furnished studio in the heart of Gulberg, ideal as a high-yield investment or a city base.",
  },
  {
    title: "Executive Villa with Home Theater",
    type: "villa",
    city: "Karachi",
    address: "DHA Phase 8, Karachi",
    price: 210000000,
    area: 7200,
    bedrooms: 6,
    bathrooms: 7,
    parking: 4,
    yearBuilt: 2022,
    images: ["1600596542815-ffad4c1539a9", "1613490493576-7fde63acd811"],
    features: ["Home Theater", "Elevator", "Pool", "Smart Home", "Basement"],
    location: { lat: 24.79, lng: 67.06 },
    status: "sold",
    description: "An iconic executive villa with every luxury: elevator, home theater, basement lounge and a temperature-controlled pool.",
  },
  {
    title: "Modern Retail Shop in Mall",
    type: "commercial",
    city: "Rawalpindi",
    address: "Saddar, Rawalpindi",
    price: 36000000,
    area: 600,
    bedrooms: 0,
    bathrooms: 1,
    parking: 5,
    yearBuilt: 2021,
    images: ["1497366216548-37526070297c", "1486406146926-c627a92ad1ab"],
    features: ["High Footfall", "Ground Floor", "Rented Out"],
    location: { lat: 33.59, lng: 73.05 },
    description: "A ground-floor retail unit with high footfall and a reliable tenant already in place.",
  },
  {
    title: "Spacious Family House near Model Town",
    type: "house",
    city: "Bahawalpur",
    address: "Model Town A, Bahawalpur",
    price: 32000000,
    area: 3200,
    bedrooms: 4,
    bathrooms: 4,
    parking: 2,
    yearBuilt: 2020,
    featured: true,
    images: ["1568605114967-8130f3a36994", "1600585154340-be6161a56a0c"],
    features: ["Garden", "Marble Flooring", "Gas & Electricity", "Servant Quarter"],
    location: { lat: 29.3956, lng: 71.6836 },
    description: "A well-built family home in a quiet, established neighbourhood of Bahawalpur, close to schools, markets and the Sadiq Public School area.",
  },
  {
    title: "10 Marla Residential Plot",
    type: "plot",
    city: "Bahawalpur",
    address: "Defence Road, Bahawalpur",
    price: 9500000,
    area: 2250,
    bedrooms: 0,
    bathrooms: 0,
    parking: 0,
    images: ["1500382017468-9049fed747ef", "1464822759023-fed622ff2c3b"],
    features: ["Corner Plot", "Gas & Electricity", "Wide Road"],
    location: { lat: 29.37, lng: 71.7 },
    description: "A ready-to-build 10 marla plot on Defence Road with all utilities available and clear documents.",
  },
  {
    title: "Commercial Shop on Ahmedpur Road",
    type: "commercial",
    city: "Bahawalpur",
    address: "Ahmedpur Road, Bahawalpur",
    price: 14500000,
    area: 450,
    bedrooms: 0,
    bathrooms: 1,
    parking: 3,
    images: ["1497366216548-37526070297c", "1486406146926-c627a92ad1ab"],
    features: ["Main Road", "Ground Floor", "High Footfall"],
    location: { lat: 29.39, lng: 71.69 },
    description: "A ground-floor shop on a busy main road, ideal for retail, a clinic or a franchise outlet.",
  },
  {
    title: "Modern 3 Bed Apartment in Gulberg Heights",
    type: "apartment",
    city: "Faisalabad",
    address: "Canal Road, Faisalabad",
    price: 18500000,
    area: 1500,
    bedrooms: 3,
    bathrooms: 3,
    parking: 1,
    yearBuilt: 2022,
    images: ["1545324418-cc1a3fa10c00", "1502672260266-1c1ef2d93688"],
    features: ["Lift", "Backup Power", "Gym", "24/7 Security"],
    location: { lat: 31.4504, lng: 73.135 },
    description: "A bright corner apartment with city views, covered parking and building-wide backup power.",
  },
  {
    title: "Corner House in Bosan Road Housing Scheme",
    type: "house",
    city: "Multan",
    address: "Bosan Road, Multan",
    price: 41000000,
    area: 4050,
    bedrooms: 5,
    bathrooms: 5,
    parking: 3,
    yearBuilt: 2021,
    images: ["1580587771525-78b9dba3b914", "1600047509807-ba8f99d2cdde"],
    features: ["Corner House", "Lawn", "Double Kitchen", "Solar Panels"],
    location: { lat: 30.1575, lng: 71.5249 },
    description: "A corner house with a large lawn, solar panels and a separate guest wing in one of Multan's most sought-after schemes.",
  },
  {
    title: "Hilltop Villa with Valley View",
    type: "villa",
    city: "Peshawar",
    address: "Hayatabad Phase 3, Peshawar",
    price: 58000000,
    area: 5400,
    bedrooms: 5,
    bathrooms: 6,
    parking: 3,
    yearBuilt: 2023,
    images: ["1613977257363-707ba9348227", "1600566753190-17f0baa2a6c3"],
    features: ["Valley View", "Fireplace", "Garden", "Home Office"],
    location: { lat: 34.0, lng: 71.45 },
    description: "A modern villa with panoramic views, a fireplace lounge and a landscaped garden in Hayatabad.",
  },
];

async function ensureUser({ name, email, password, role }) {
  email = email.toLowerCase();
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    await User.create({ name, email, password, role });
    console.log(`${name} account created: ${email}`);
  } else if (user.role !== role || !(await user.matchPassword(password))) {
    // .env is the source of truth: a new ADMIN_PASSWORD takes effect on the next start
    user.role = role;
    user.password = password;
    await user.save();
    console.log(`${name} account updated from .env: ${email}`);
  }
}

export async function seedAdmin() {
  await ensureUser({
    name: "Admin",
    email: process.env.ADMIN_EMAIL || "admin@estate.com",
    password: process.env.ADMIN_PASSWORD || "Admin@123",
    role: "admin",
  });
  // optional public read-only account, so visitors (e.g. recruiters) can look around the dashboard safely
  if (process.env.DEMO_EMAIL && process.env.DEMO_PASSWORD)
    await ensureUser({ name: "Demo Admin", email: process.env.DEMO_EMAIL, password: process.env.DEMO_PASSWORD, role: "demo" });
}

export async function seedProperties({ force = false } = {}) {
  if (force) await Property.deleteMany({});
  // Only seed an empty database, so listings the admin deleted or edited never come back on restart.
  if (await Property.estimatedDocumentCount()) return false;
  await Property.insertMany(
    properties.map((p, i) => ({ ...p, images: p.images.map(img), agent: agents[i % agents.length] }))
  );
  console.log(`Seeded ${properties.length} properties`);
  return true;
}
