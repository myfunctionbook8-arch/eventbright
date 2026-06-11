import { Client, Databases, Permission, Role } from 'node-appwrite';

const client = new Client()
    .setEndpoint('https://fra.cloud.appwrite.io/v1')
    .setProject('6a2867e2001e2d118f5e')
    .setKey('standard_4d184faab713d65d93126180561097442f6befb3be65225137816f3ca43d4490eb94cba988557fd82a07f458f07a657b02bdc2ca3d0efd8c0afaa0c3c5f9a1f51d7762207ad6657513f2abc78a2fde3401055e35d1c9597bd571b8c108e7cd6f95c7f7e0160061c7bf865c8cc51e3d7aad0856ac7e0931a2225744cc41c6a2c3');

const databases = new Databases(client);
const dbId = '6a28694e0011040384f9';

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
    try {
        console.log("Setting up Venues collection...");
        try {
            await databases.createCollection(dbId, 'Venues', 'Venues', [Permission.read(Role.any()), Permission.write(Role.any())]);
            console.log("Collection 'Venues' created.");
        } catch (e) {
            console.log("Venues collection might already exist:", e.message);
        }

        const venueAttrs = [
            { id: 'name', size: 255, required: true },
            { id: 'location', size: 255, required: true },
            { id: 'images', size: 5000, required: false }, // Store comma-separated image URLs or JSON
            { id: 'rating', size: 50, required: false },
            { id: 'eventsHosted', size: 50, required: false },
            { id: 'discount', size: 50, required: false },
            { id: 'description', size: 5000, required: false },
            { id: 'capacity', size: 255, required: false },
            { id: 'parking', size: 255, required: false },
            { id: 'acAvailable', size: 255, required: false },
            { id: 'cateringPolicy', size: 500, required: false },
            { id: 'contactInfo', size: 255, required: false },
            { id: 'mapsLink', size: 1000, required: false },
            { id: 'status', size: 50, required: false } // 'Active' or 'Inactive'
        ];

        for (let attr of venueAttrs) {
            try {
                await databases.createStringAttribute(dbId, 'Venues', attr.id, attr.size, attr.required);
                console.log(`Added Venues attribute: ${attr.id}`);
            } catch (e) {
                console.log(`Attribute ${attr.id} exists or error:`, e.message);
            }
        }

        console.log("Setting up VenueInquiries collection...");
        try {
            await databases.createCollection(dbId, 'VenueInquiries', 'VenueInquiries', [Permission.read(Role.any()), Permission.write(Role.any())]);
            console.log("Collection 'VenueInquiries' created.");
        } catch (e) {
            console.log("VenueInquiries collection might already exist:", e.message);
        }

        const inquiryAttrs = [
            { id: 'name', size: 255, required: true },
            { id: 'phone', size: 50, required: true },
            { id: 'email', size: 255, required: true },
            { id: 'venueId', size: 255, required: true },
            { id: 'venueName', size: 255, required: true },
            { id: 'eventDate', size: 100, required: true }
        ];

        for (let attr of inquiryAttrs) {
            try {
                await databases.createStringAttribute(dbId, 'VenueInquiries', attr.id, attr.size, attr.required);
                console.log(`Added VenueInquiries attribute: ${attr.id}`);
            } catch (e) {
                console.log(`Attribute ${attr.id} exists or error:`, e.message);
            }
        }

        console.log("Waiting 5 seconds for attributes to be ready...");
        await sleep(5000);

        console.log("Seeding venues...");
        const seedVenues = [
            { name: "Arv Banquet & Convention Centre Flavours", location: "Thrissur" },
            { name: "Bala Sastha Auditorium, Annanadu - Vellopilly", location: "Thrissur" },
            { name: "Bismi Auditorium", location: "Thrissur" },
            { name: "Cherakulam Tourist Home", location: "Thrissur" },
            { name: "Cosmos Club, Chalakudy", location: "Thrissur" },
            { name: "CUC Auditorium Jubilee Hall, Mala", location: "Thrissur" },
            { name: "Giby Farm, Mala, Kerala", location: "Anywhere in India" },
            { name: "J D Sabha Convention Centre, Methala, Kodungallur", location: "Thrissur" },
            { name: "KRK, Mapranam, Irinjalakuda", location: "Thrissur" },
            { name: "Lalys Convention Centre - Opal Hall, Mannuthy", location: "Thrissur" },
            { name: "Maliyekkal Garden, Mala", location: "Thrissur" },
            { name: "PKM Auditorium, Kaduppassery", location: "Thrissur" },
            { name: "Puzhayoram International Convention Center A/C, Mannuthy", location: "Ernakulam" },
            { name: "Rejoice Auditorium", location: "Thrissur" },
            { name: "Sindhu Convention Centre, Irinjalakuda", location: "Thrissur" },
            { name: "SN Club Auditorium, Irinjalakuda", location: "Thrissur" },
            { name: "SNG Trust Hall, Chalakudy", location: "Thrissur" },
            { name: "Sreenarayana Samajam Auditorium, Methala", location: "Thrissur" },
            { name: "St Mary's Parish Hall, Kuzhikkattussery", location: "Thrissur" },
            { name: "St Thomas Cathedral Convention Centre, Irinjalakuda", location: "Thrissur" },
            { name: "Usha Banquet Hall, Annanad", location: "Thrissur" },
            { name: "VBS Auditorium, Kodungallur (Only Veg)", location: "Thrissur" }
        ];

        for (let v of seedVenues) {
            try {
                // Generate random rating 4 or 5
                const rating = (Math.random() > 0.5 ? "5.0" : "4.5");
                // Generate random events 1-50
                const events = Math.floor(Math.random() * 50) + 1;
                // Generate random discount 5% - 10%
                const discount = Math.floor(Math.random() * 6) + 5; // 5 to 10
                
                await databases.createDocument(dbId, 'Venues', 'unique()', {
                    name: v.name,
                    location: v.location,
                    images: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80', // default placeholder
                    rating: rating,
                    eventsHosted: events.toString(),
                    discount: `${discount}%`,
                    description: `A premier venue situated in ${v.location}, perfect for hosting your grand celebrations, weddings, and corporate events. Offering premium hospitality and state-of-the-art facilities.`,
                    capacity: "500 Guests",
                    parking: "Ample parking space available for up to 100 cars",
                    acAvailable: "Fully Air-Conditioned",
                    cateringPolicy: "Internal & External catering allowed",
                    contactInfo: "+91 98451 29384",
                    mapsLink: "https://maps.google.com/?q=" + encodeURIComponent(v.name + ", " + v.location),
                    status: "Active"
                });
                console.log(`Seeded venue: ${v.name}`);
            } catch (e) {
                console.error(`Error seeding ${v.name}:`, e.message);
            }
        }
        console.log("All tasks completed!");
    } catch(e) {
        console.error("Global run error:", e);
    }
}

run();
