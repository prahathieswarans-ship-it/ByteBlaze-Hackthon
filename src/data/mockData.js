// src/data/mockData.js

export const currentUser = {
  name: "Dr. Meenakshi Rajan",
  branch: "Apollo Blood Bank – Greams Road, Chennai",
  branchId: "bb_001",
};

export const bloodBanks = [
  { id: "bb_001", name: "Apollo Blood Bank", location: "Greams Road, Chennai", lat: 13.0569, lng: 80.2461 },
  { id: "bb_002", name: "SRMC Blood Centre", location: "Porur, Chennai",       lat: 13.0358, lng: 80.1617 },
  { id: "bb_003", name: "Lifeline Blood Bank", location: "T. Nagar, Chennai",  lat: 13.0408, lng: 80.2340 },
];

export const requests = [
  {
    id: "req_001",
    name: "Arjun Suresh",
    blood_type: "O+",
    location: "Mylapore, Chennai",
    lat: 13.0336, lng: 80.2689,
    distance_km: 2.4,
    phone: "+91 98400 12345",
    timestamp: "2026-07-17T06:12:00Z",
    status: "pending",
    notes: "Patient undergoing emergency surgery at Kauvery Hospital.",
  },
  {
    id: "req_002",
    name: "Priya Balaji",
    blood_type: "A-",
    location: "Adyar, Chennai",
    lat: 13.0012, lng: 80.2565,
    distance_km: 4.1,
    phone: "+91 94450 67890",
    timestamp: "2026-07-17T05:48:00Z",
    status: "pending",
    notes: "Thalassemia patient requiring routine transfusion.",
  },
  {
    id: "req_003",
    name: "Karthik Nair",
    blood_type: "B+",
    location: "Egmore, Chennai",
    lat: 13.0738, lng: 80.2601,
    distance_km: 1.8,
    phone: "+91 91760 33210",
    timestamp: "2026-07-17T04:30:00Z",
    status: "accepted",
    notes: "Post-accident blood loss. ICU patient.",
  },
  {
    id: "req_004",
    name: "Divya Mohan",
    blood_type: "AB-",
    location: "Kilpauk, Chennai",
    lat: 13.0821, lng: 80.2438,
    distance_km: 3.3,
    phone: "+91 87540 99100",
    timestamp: "2026-07-16T22:15:00Z",
    status: "fulfilled",
    notes: "",
  },
  {
    id: "req_005",
    name: "Muthu Krishnan",
    blood_type: "O-",
    location: "Tambaram, Chennai",
    lat: 12.9249, lng: 80.1000,
    distance_km: 16.7,
    phone: "+91 99410 54321",
    timestamp: "2026-07-16T18:00:00Z",
    status: "expired",
    notes: "Rare type. Could not be fulfilled in time.",
  },
  {
    id: "req_006",
    name: "Senthil Kumar",
    blood_type: "A+",
    location: "Anna Nagar, Chennai",
    lat: 13.0849, lng: 80.2101,
    distance_km: 2.9,
    phone: "+91 80563 77720",
    timestamp: "2026-07-17T07:01:00Z",
    status: "pending",
    notes: "Dengue fever, platelet count very low.",
  },
  {
    id: "req_007",
    name: "Lakshmi Venkat",
    blood_type: "B-",
    location: "Nungambakkam, Chennai",
    lat: 13.0590, lng: 80.2437,
    distance_km: 0.9,
    phone: "+91 93820 14400",
    timestamp: "2026-07-17T07:09:00Z",
    status: "pending",
    notes: "",
  },
];

export const stock = {
  blood_bank_id: "bb_001",
  "A+": 9,
  "A-": 2,
  "B+": 14,
  "B-": 3,
  "AB+": 5,
  "AB-": 0,
  "O+": 18,
  "O-": 4,
};

// Max realistic stock reference for percentage bars
export const STOCK_MAX = 20;

export const history = requests.filter(r => ["fulfilled", "expired"].includes(r.status));
