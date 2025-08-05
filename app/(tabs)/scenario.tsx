import SecondaryHeader from '@/components/secondaryHeader';
import CustomAlert from '@/components/ui/CustomAlert';
import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { account, databases, getValidJwt, ID } from '@/lib/appwrite';
import { useRouter } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';

const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';
const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID;
const APPWRITE_ROLEPLAY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_COLLECTION_ID;

// Common scenario templates
const SCENARIO_TEMPLATES = [
  // Daily Life & Social
  { id: 1, scenario: "Ordering coffee at a café", yourRole: "Customer ordering coffee", botRole: "Barista taking the order" },
  { id: 2, scenario: "Grocery shopping", yourRole: "Customer shopping for groceries", botRole: "Store clerk helping customers" },
  { id: 3, scenario: "Asking for directions", yourRole: "Tourist asking for directions", botRole: "Local person giving directions" },
  { id: 4, scenario: "Restaurant dinner", yourRole: "Customer dining at a restaurant", botRole: "Waiter serving customers" },
  { id: 5, scenario: "Making a hotel reservation", yourRole: "Guest making a reservation", botRole: "Hotel receptionist" },
  
  // Professional & Business
  { id: 6, scenario: "Job interview", yourRole: "Job candidate being interviewed", botRole: "Hiring manager conducting interview" },
  { id: 7, scenario: "Business meeting", yourRole: "Team member in a business meeting", botRole: "Project manager leading meeting" },
  { id: 8, scenario: "Customer service call", yourRole: "Customer with a problem", botRole: "Customer service representative" },
  { id: 9, scenario: "Salary negotiation", yourRole: "Employee requesting a raise", botRole: "Manager discussing compensation" },
  { id: 10, scenario: "Networking event", yourRole: "Professional networking", botRole: "Industry expert at networking event" },
  
  // Healthcare & Medical
  { id: 11, scenario: "Doctor's appointment", yourRole: "Patient visiting doctor", botRole: "Doctor examining patient" },
  { id: 12, scenario: "Pharmacy visit", yourRole: "Customer picking up prescription", botRole: "Pharmacist helping customer" },
  { id: 13, scenario: "Emergency room", yourRole: "Patient with emergency", botRole: "Emergency room nurse" },
  { id: 14, scenario: "Dental checkup", yourRole: "Patient at dental appointment", botRole: "Dentist performing checkup" },
  { id: 15, scenario: "Physical therapy", yourRole: "Patient in physical therapy", botRole: "Physical therapist" },
  
  // Education & Learning
  { id: 16, scenario: "University enrollment", yourRole: "Student enrolling in university", botRole: "Admissions counselor" },
  { id: 17, scenario: "Library research", yourRole: "Student researching at library", botRole: "Librarian helping with research" },
  { id: 18, scenario: "Parent-teacher conference", yourRole: "Parent meeting with teacher", botRole: "Teacher discussing student progress" },
  { id: 19, scenario: "Tutoring session", yourRole: "Student receiving tutoring", botRole: "Tutor helping with studies" },
  { id: 20, scenario: "Language exchange", yourRole: "Language learner practicing", botRole: "Native speaker teaching" },
  
  // Travel & Transportation
  { id: 21, scenario: "Airport check-in", yourRole: "Passenger checking in for flight", botRole: "Airport check-in agent" },
  { id: 22, scenario: "Taxi ride", yourRole: "Passenger taking a taxi", botRole: "Taxi driver" },
  { id: 23, scenario: "Train station", yourRole: "Traveler buying train ticket", botRole: "Train station clerk" },
  { id: 24, scenario: "Car rental", yourRole: "Customer renting a car", botRole: "Car rental agent" },
  { id: 25, scenario: "Border crossing", yourRole: "Traveler crossing border", botRole: "Immigration officer" },
  
  // Shopping & Services
  { id: 26, scenario: "Clothing store", yourRole: "Customer shopping for clothes", botRole: "Sales associate helping customer" },
  { id: 27, scenario: "Electronics store", yourRole: "Customer buying electronics", botRole: "Tech sales representative" },
  { id: 28, scenario: "Hair salon", yourRole: "Customer getting haircut", botRole: "Hair stylist" },
  { id: 29, scenario: "Post office", yourRole: "Customer mailing package", botRole: "Postal worker" },
  { id: 30, scenario: "Bank visit", yourRole: "Customer at bank", botRole: "Bank teller" },
  
  // Entertainment & Leisure
  { id: 31, scenario: "Movie theater", yourRole: "Customer buying movie tickets", botRole: "Movie theater employee" },
  { id: 32, scenario: "Gym membership", yourRole: "Person joining gym", botRole: "Gym membership consultant" },
  { id: 33, scenario: "Concert venue", yourRole: "Concert-goer", botRole: "Venue staff member" },
  { id: 34, scenario: "Museum visit", yourRole: "Museum visitor", botRole: "Museum tour guide" },
  { id: 35, scenario: "Sports event", yourRole: "Sports fan at game", botRole: "Stadium concession worker" },
  
  // Housing & Real Estate
  { id: 36, scenario: "Apartment hunting", yourRole: "Person looking for apartment", botRole: "Real estate agent" },
  { id: 37, scenario: "Home repair", yourRole: "Homeowner needing repair", botRole: "Repair technician" },
  { id: 38, scenario: "Moving services", yourRole: "Person hiring movers", botRole: "Moving company representative" },
  { id: 39, scenario: "Utility setup", yourRole: "New resident setting up utilities", botRole: "Utility company representative" },
  { id: 40, scenario: "Neighborhood meeting", yourRole: "Resident at community meeting", botRole: "Neighborhood association leader" },
  
  // Technology & Digital
  { id: 41, scenario: "Tech support", yourRole: "Customer with tech problem", botRole: "Technical support specialist" },
  { id: 42, scenario: "Phone store", yourRole: "Customer buying new phone", botRole: "Mobile phone sales rep" },
  { id: 43, scenario: "Internet setup", yourRole: "Customer setting up internet", botRole: "Internet service technician" },
  { id: 44, scenario: "App development meeting", yourRole: "Client discussing app idea", botRole: "App developer" },
  { id: 45, scenario: "Social media consultation", yourRole: "Business owner seeking help", botRole: "Social media consultant" },
  
  // Family & Relationships
  { id: 46, scenario: "First date", yourRole: "Person on first date", botRole: "Date partner" },
  { id: 47, scenario: "Family dinner", yourRole: "Family member at dinner", botRole: "Parent hosting dinner" },
  { id: 48, scenario: "Wedding planning", yourRole: "Person planning wedding", botRole: "Wedding planner" },
  { id: 49, scenario: "Babysitter interview", yourRole: "Parent hiring babysitter", botRole: "Potential babysitter" },
  { id: 50, scenario: "Relationship counseling", yourRole: "Person in counseling", botRole: "Relationship counselor" },
  
  // Legal & Government
  { id: 51, scenario: "Court appearance", yourRole: "Person in court", botRole: "Court clerk" },
  { id: 52, scenario: "Government office visit", yourRole: "Citizen requesting documents", botRole: "Government clerk" },
  { id: 53, scenario: "Lawyer consultation", yourRole: "Client seeking legal advice", botRole: "Lawyer providing consultation" },
  { id: 54, scenario: "Voting process", yourRole: "Voter at polling station", botRole: "Election worker" },
  { id: 55, scenario: "Immigration office", yourRole: "Person applying for visa", botRole: "Immigration officer" },
  
  // Emergency & Safety
  { id: 56, scenario: "Police report", yourRole: "Person reporting incident", botRole: "Police officer" },
  { id: 57, scenario: "Fire department", yourRole: "Person calling fire department", botRole: "Fire department dispatcher" },
  { id: 58, scenario: "Insurance claim", yourRole: "Person filing insurance claim", botRole: "Insurance adjuster" },
  { id: 59, scenario: "Road accident", yourRole: "Driver in minor accident", botRole: "Other driver" },
  { id: 60, scenario: "Lost and found", yourRole: "Person who lost something", botRole: "Lost and found clerk" },
  
  // Cultural & Events
  { id: 61, scenario: "Art gallery opening", yourRole: "Art enthusiast", botRole: "Gallery curator" },
  { id: 62, scenario: "Cultural festival", yourRole: "Festival visitor", botRole: "Cultural event organizer" },
  { id: 63, scenario: "Religious service", yourRole: "Congregation member", botRole: "Religious leader" },
  { id: 64, scenario: "Community volunteer", yourRole: "New volunteer", botRole: "Volunteer coordinator" },
  { id: 65, scenario: "Charity fundraiser", yourRole: "Potential donor", botRole: "Charity representative" },
  
  // Hobbies & Interests
  { id: 66, scenario: "Cooking class", yourRole: "Cooking student", botRole: "Cooking instructor" },
  { id: 67, scenario: "Photography workshop", yourRole: "Photography enthusiast", botRole: "Professional photographer" },
  { id: 68, scenario: "Book club meeting", yourRole: "Book club member", botRole: "Book club facilitator" },
  { id: 69, scenario: "Gardening center", yourRole: "Gardening beginner", botRole: "Gardening expert" },
  { id: 70, scenario: "Music lesson", yourRole: "Music student", botRole: "Music teacher" },
  
  // Seasonal & Holiday
  { id: 71, scenario: "Christmas shopping", yourRole: "Holiday shopper", botRole: "Store employee during holidays" },
  { id: 72, scenario: "Summer vacation planning", yourRole: "Person planning vacation", botRole: "Travel agent" },
  { id: 73, scenario: "Halloween costume shop", yourRole: "Customer buying costume", botRole: "Costume shop employee" },
  { id: 74, scenario: "New Year's party", yourRole: "Party guest", botRole: "Party host" },
  { id: 75, scenario: "Spring cleaning service", yourRole: "Homeowner hiring cleaners", botRole: "Cleaning service representative" },
  
  // Sports & Fitness
  { id: 76, scenario: "Personal trainer session", yourRole: "Fitness client", botRole: "Personal trainer" },
  { id: 77, scenario: "Sports equipment store", yourRole: "Customer buying equipment", botRole: "Sports equipment specialist" },
  { id: 78, scenario: "Marathon registration", yourRole: "Runner registering for race", botRole: "Race registration volunteer" },
  { id: 79, scenario: "Swimming lesson", yourRole: "Swimming student", botRole: "Swimming instructor" },
  { id: 80, scenario: "Yoga class", yourRole: "Yoga student", botRole: "Yoga instructor" },
  
  // Food & Dining
  { id: 81, scenario: "Fine dining restaurant", yourRole: "Diner at upscale restaurant", botRole: "Professional waiter" },
  { id: 82, scenario: "Food truck order", yourRole: "Customer at food truck", botRole: "Food truck owner" },
  { id: 83, scenario: "Wine tasting", yourRole: "Wine enthusiast", botRole: "Sommelier" },
  { id: 84, scenario: "Farmers market", yourRole: "Customer at farmers market", botRole: "Local farmer vendor" },
  { id: 85, scenario: "Restaurant complaint", yourRole: "Unhappy customer", botRole: "Restaurant manager" },
  
  // Animals & Pets
  { id: 86, scenario: "Veterinarian visit", yourRole: "Pet owner", botRole: "Veterinarian" },
  { id: 87, scenario: "Pet adoption", yourRole: "Person adopting pet", botRole: "Animal shelter volunteer" },
  { id: 88, scenario: "Dog training class", yourRole: "Dog owner", botRole: "Dog trainer" },
  { id: 89, scenario: "Pet grooming", yourRole: "Pet owner", botRole: "Pet groomer" },
  { id: 90, scenario: "Pet store visit", yourRole: "Customer buying pet supplies", botRole: "Pet store employee" },
  
  // Fantasy & Adventure - Final 10
  { id: 91, scenario: "Dragon encounter", yourRole: "Brave adventurer", botRole: "Ancient dragon" },
  { id: 92, scenario: "Magic potion shop", yourRole: "Customer seeking magical remedy", botRole: "Wise alchemist" },
  { id: 93, scenario: "Enchanted forest", yourRole: "Lost traveler", botRole: "Mystical forest guardian" },
  { id: 94, scenario: "Wizard's tower", yourRole: "Apprentice seeking knowledge", botRole: "Powerful wizard" },
  { id: 95, scenario: "Fairy kingdom", yourRole: "Human visitor", botRole: "Fairy queen" },
  { id: 96, scenario: "Pirate ship adventure", yourRole: "New crew member", botRole: "Pirate captain" },
  { id: 97, scenario: "Time travel incident", yourRole: "Accidental time traveler", botRole: "Future scientist" },
  { id: 98, scenario: "Alien first contact", yourRole: "Human ambassador", botRole: "Friendly alien diplomat" },
  { id: 99, scenario: "Superhero training", yourRole: "New superhero", botRole: "Experienced mentor hero" },
  { id: 100, scenario: "Vampire's castle", yourRole: "Curious visitor", botRole: "Charming vampire lord" },

  // SECOND SET - 100 NEW SCENARIOS (IDs 101-200)
  
  // Mental Health & Wellness
  { id: 101, scenario: "Meditation retreat", yourRole: "Stressed participant seeking peace", botRole: "Mindfulness instructor" },
  { id: 102, scenario: "Therapy session", yourRole: "Person working through anxiety", botRole: "Licensed therapist" },
  { id: 103, scenario: "Support group meeting", yourRole: "Group member sharing struggles", botRole: "Group facilitator" },
  { id: 104, scenario: "Wellness spa visit", yourRole: "Client booking treatments", botRole: "Spa wellness coordinator" },
  { id: 105, scenario: "Life coaching session", yourRole: "Person seeking direction", botRole: "Professional life coach" },
  
  // Automotive & Transportation
  { id: 106, scenario: "Car dealership", yourRole: "Customer buying first car", botRole: "Car salesperson" },
  { id: 107, scenario: "Auto repair shop", yourRole: "Car owner with engine trouble", botRole: "Automotive mechanic" },
  { id: 108, scenario: "Driving lesson", yourRole: "New driver learning", botRole: "Driving instructor" },
  { id: 109, scenario: "Gas station", yourRole: "Driver asking for directions", botRole: "Gas station attendant" },
  { id: 110, scenario: "Motorcycle store", yourRole: "Customer interested in motorcycles", botRole: "Motorcycle dealer" },
  
  // Creative Arts & Design
  { id: 111, scenario: "Art studio visit", yourRole: "Art student seeking guidance", botRole: "Professional artist" },
  { id: 112, scenario: "Tattoo parlor", yourRole: "First-time tattoo client", botRole: "Tattoo artist" },
  { id: 113, scenario: "Interior design consultation", yourRole: "Homeowner renovating space", botRole: "Interior designer" },
  { id: 114, scenario: "Pottery class", yourRole: "Beginner learning ceramics", botRole: "Pottery instructor" },
  { id: 115, scenario: "Fashion design meeting", yourRole: "Client commissioning outfit", botRole: "Fashion designer" },
  
  // Science & Research
  { id: 116, scenario: "Laboratory experiment", yourRole: "Research assistant", botRole: "Lead scientist" },
  { id: 117, scenario: "Science museum", yourRole: "Curious visitor", botRole: "Science educator" },
  { id: 118, scenario: "Environmental survey", yourRole: "Concerned citizen", botRole: "Environmental researcher" },
  { id: 119, scenario: "Space observatory", yourRole: "Astronomy enthusiast", botRole: "Professional astronomer" },
  { id: 120, scenario: "Marine biology dive", yourRole: "Student researcher", botRole: "Marine biologist" },
  
  // Adventure & Outdoor Activities
  { id: 121, scenario: "Mountain climbing expedition", yourRole: "Novice climber", botRole: "Experienced mountain guide" },
  { id: 122, scenario: "Camping equipment store", yourRole: "First-time camper", botRole: "Outdoor gear specialist" },
  { id: 123, scenario: "Fishing charter", yourRole: "Inexperienced angler", botRole: "Professional fishing guide" },
  { id: 124, scenario: "Hiking trail", yourRole: "Lost hiker", botRole: "Park ranger" },
  { id: 125, scenario: "Scuba diving lesson", yourRole: "Diving student", botRole: "Certified diving instructor" },
  
  // Digital & Tech Innovation
  { id: 126, scenario: "Startup pitch meeting", yourRole: "Entrepreneur seeking funding", botRole: "Venture capitalist" },
  { id: 127, scenario: "Cryptocurrency exchange", yourRole: "New investor", botRole: "Crypto trading advisor" },
  { id: 128, scenario: "Gaming tournament", yourRole: "Competitive gamer", botRole: "Tournament organizer" },
  { id: 129, scenario: "Virtual reality arcade", yourRole: "First-time VR user", botRole: "VR experience guide" },
  { id: 130, scenario: "AI development lab", yourRole: "Computer science student", botRole: "AI researcher" },
  
  // International & Cultural Exchange
  { id: 131, scenario: "Embassy visit", yourRole: "Citizen needing passport help", botRole: "Consular officer" },
  { id: 132, scenario: "Cultural exchange program", yourRole: "Student going abroad", botRole: "Exchange coordinator" },
  { id: 133, scenario: "International business dinner", yourRole: "Foreign business visitor", botRole: "Local business host" },
  { id: 134, scenario: "Translation service", yourRole: "Person needing document translated", botRole: "Professional translator" },
  { id: 135, scenario: "Foreign language immersion", yourRole: "Language learner abroad", botRole: "Host family member" },
  
  // Specialized Professional Services
  { id: 136, scenario: "Accounting office", yourRole: "Small business owner", botRole: "Tax accountant" },
  { id: 137, scenario: "Architecture firm", yourRole: "Client planning home", botRole: "Licensed architect" },
  { id: 138, scenario: "Engineering consultation", yourRole: "Project manager", botRole: "Structural engineer" },
  { id: 139, scenario: "Marketing agency", yourRole: "Business owner needing promotion", botRole: "Marketing strategist" },
  { id: 140, scenario: "Investment advisory", yourRole: "First-time investor", botRole: "Financial advisor" },
  
  // Entertainment Industry
  { id: 141, scenario: "Record studio", yourRole: "Aspiring musician", botRole: "Music producer" },
  { id: 142, scenario: "Theater audition", yourRole: "Actor auditioning", botRole: "Casting director" },
  { id: 143, scenario: "Film set", yourRole: "Background extra", botRole: "Assistant director" },
  { id: 144, scenario: "Comedy club", yourRole: "Nervous comedian", botRole: "Club manager" },
  { id: 145, scenario: "Dance studio", yourRole: "Adult beginner", botRole: "Dance instructor" },
  
  // Specialized Healthcare
  { id: 146, scenario: "Nutrition consultation", yourRole: "Person wanting healthier diet", botRole: "Registered dietitian" },
  { id: 147, scenario: "Chiropractor office", yourRole: "Patient with back pain", botRole: "Chiropractor" },
  { id: 148, scenario: "Mental health crisis center", yourRole: "Person in emotional distress", botRole: "Crisis counselor" },
  { id: 149, scenario: "Fertility clinic", yourRole: "Couple seeking help", botRole: "Fertility specialist" },
  { id: 150, scenario: "Alternative medicine clinic", yourRole: "Patient exploring options", botRole: "Holistic practitioner" },
  
  // Academic & Research Institutions
  { id: 151, scenario: "Graduate school interview", yourRole: "Prospective graduate student", botRole: "Department professor" },
  { id: 152, scenario: "Research conference", yourRole: "Junior researcher presenting", botRole: "Senior academic" },
  { id: 153, scenario: "Academic writing center", yourRole: "Student needing help", botRole: "Writing tutor" },
  { id: 154, scenario: "Study abroad office", yourRole: "Student planning semester abroad", botRole: "Study abroad advisor" },
  { id: 155, scenario: "PhD defense", yourRole: "Doctoral candidate", botRole: "Dissertation committee member" },
  
  // Luxury & High-End Services
  { id: 156, scenario: "Private jet charter", yourRole: "Executive booking flight", botRole: "Charter service coordinator" },
  { id: 157, scenario: "Luxury hotel concierge", yourRole: "VIP guest", botRole: "Personal concierge" },
  { id: 158, scenario: "Personal shopping service", yourRole: "Busy professional", botRole: "Personal shopper" },
  { id: 159, scenario: "Wine cellar consultation", yourRole: "Wine collector", botRole: "Wine investment advisor" },
  { id: 160, scenario: "Yacht rental", yourRole: "Customer planning event", botRole: "Yacht charter specialist" },
  
  // Crisis & Emergency Response
  { id: 161, scenario: "Natural disaster evacuation", yourRole: "Resident needing help", botRole: "Emergency coordinator" },
  { id: 162, scenario: "Crisis hotline call", yourRole: "Person in emotional crisis", botRole: "Crisis hotline operator" },
  { id: 163, scenario: "Disaster relief center", yourRole: "Disaster victim", botRole: "Relief volunteer" },
  { id: 164, scenario: "Emergency preparedness meeting", yourRole: "Community member", botRole: "Emergency management official" },
  { id: 165, scenario: "Search and rescue operation", yourRole: "Missing person's family", botRole: "Search and rescue coordinator" },
  
  // Alternative Lifestyles & Communities
  { id: 166, scenario: "Commune visit", yourRole: "Curious outsider", botRole: "Commune leader" },
  { id: 167, scenario: "Tiny house community", yourRole: "Person considering tiny living", botRole: "Tiny house resident" },
  { id: 168, scenario: "Nomadic lifestyle meetup", yourRole: "Aspiring digital nomad", botRole: "Experienced nomad" },
  { id: 169, scenario: "Sustainable living workshop", yourRole: "Person wanting eco-friendly life", botRole: "Sustainability expert" },
  { id: 170, scenario: "Off-grid homestead", yourRole: "City person visiting", botRole: "Homesteader" },
  
  // Unique Professional Fields
  { id: 171, scenario: "Archaeological dig", yourRole: "Archaeology student", botRole: "Lead archaeologist" },
  { id: 172, scenario: "Forensic lab", yourRole: "Criminal justice student", botRole: "Forensic scientist" },
  { id: 173, scenario: "Weather station", yourRole: "Journalism student", botRole: "Meteorologist" },
  { id: 174, scenario: "Beekeeping farm", yourRole: "Urban gardener", botRole: "Professional beekeeper" },
  { id: 175, scenario: "Circus training", yourRole: "Amateur performer", botRole: "Circus instructor" },
  
  // Modern Social Issues
  { id: 176, scenario: "Homeless shelter", yourRole: "Volunteer helper", botRole: "Shelter coordinator" },
  { id: 177, scenario: "Food bank", yourRole: "Community volunteer", botRole: "Food bank manager" },
  { id: 178, scenario: "Elderly care facility", yourRole: "Family member visiting", botRole: "Care facility director" },
  { id: 179, scenario: "Addiction recovery center", yourRole: "Person seeking help", botRole: "Recovery counselor" },
  { id: 180, scenario: "Women's shelter", yourRole: "Social work student", botRole: "Shelter advocate" },
  
  // Futuristic & Emerging Fields
  { id: 181, scenario: "Gene therapy clinic", yourRole: "Patient considering treatment", botRole: "Genetic counselor" },
  { id: 182, scenario: "Space tourism office", yourRole: "Wealthy adventurer", botRole: "Space travel agent" },
  { id: 183, scenario: "Robot manufacturing plant", yourRole: "Engineering intern", botRole: "Robotics engineer" },
  { id: 184, scenario: "Vertical farm", yourRole: "Agriculture student", botRole: "Vertical farming specialist" },
  { id: 185, scenario: "Drone delivery service", yourRole: "New customer", botRole: "Drone logistics coordinator" },
  
  // Unique Cultural Experiences
  { id: 186, scenario: "Traditional craftsman workshop", yourRole: "Cultural enthusiast", botRole: "Master craftsperson" },
  { id: 187, scenario: "Monastery retreat", yourRole: "Spiritual seeker", botRole: "Monastery guide" },
  { id: 188, scenario: "Indigenous cultural center", yourRole: "Student learning history", botRole: "Cultural educator" },
  { id: 189, scenario: "Artisan market", yourRole: "Tourist shopping", botRole: "Local artisan" },
  { id: 190, scenario: "Historical reenactment", yourRole: "History enthusiast", botRole: "Reenactment coordinator" },
  
  // Extreme & Unusual Scenarios
  { id: 191, scenario: "Storm chasing expedition", yourRole: "Weather enthusiast", botRole: "Professional storm chaser" },
  { id: 192, scenario: "Ice hotel", yourRole: "Adventure traveler", botRole: "Ice hotel manager" },
  { id: 193, scenario: "Underground cave tour", yourRole: "Geology student", botRole: "Cave exploration guide" },
  { id: 194, scenario: "Survival training camp", yourRole: "Office worker seeking adventure", botRole: "Survival instructor" },
  { id: 195, scenario: "Antarctic research station", yourRole: "Journalist visiting", botRole: "Antarctic researcher" },
  
  // Final Unique Scenarios
  { id: 196, scenario: "Escape room business", yourRole: "Team building participant", botRole: "Escape room game master" },
  { id: 197, scenario: "Professional organizer service", yourRole: "Overwhelmed homeowner", botRole: "Professional organizer" },
  { id: 198, scenario: "Pet psychic consultation", yourRole: "Concerned pet owner", botRole: "Animal communicator" },
  { id: 199, scenario: "Mystery dinner theater", yourRole: "Audience participant", botRole: "Actor in mystery play" },
  { id: 200, scenario: "Zero-gravity experience", yourRole: "Thrill-seeking tourist", botRole: "Zero-gravity flight instructor" },

  // THIRD SET - 100 MORE SCENARIOS (IDs 201-300)
  
  // Military & Defense
  { id: 201, scenario: "Military recruitment office", yourRole: "Young person considering service", botRole: "Military recruiter" },
  { id: 202, scenario: "Veterans affairs office", yourRole: "Veteran seeking benefits", botRole: "VA counselor" },
  { id: 203, scenario: "Military base tour", yourRole: "Civilian visitor", botRole: "Base tour guide" },
  { id: 204, scenario: "Defense contractor meeting", yourRole: "Engineer presenting design", botRole: "Military procurement officer" },
  { id: 205, scenario: "Military academy interview", yourRole: "Cadet applicant", botRole: "Academy admissions officer" },
  
  // Maritime & Nautical
  { id: 206, scenario: "Coast guard station", yourRole: "Boater in distress", botRole: "Coast guard officer" },
  { id: 207, scenario: "Maritime museum", yourRole: "History enthusiast", botRole: "Naval historian" },
  { id: 208, scenario: "Commercial fishing vessel", yourRole: "Marine biology observer", botRole: "Fishing boat captain" },
  { id: 209, scenario: "Lighthouse keeper station", yourRole: "Tourist visiting", botRole: "Lighthouse keeper" },
  { id: 210, scenario: "Submarine tour", yourRole: "Curious visitor", botRole: "Submarine guide" },
  
  // Aviation & Aerospace
  { id: 211, scenario: "Flight training school", yourRole: "Student pilot", botRole: "Flight instructor" },
  { id: 212, scenario: "Air traffic control tower", yourRole: "Aviation student", botRole: "Air traffic controller" },
  { id: 213, scenario: "Aerospace engineering firm", yourRole: "New graduate", botRole: "Senior aerospace engineer" },
  { id: 214, scenario: "Private pilot consultation", yourRole: "Wealthy executive", botRole: "Private aviation advisor" },
  { id: 215, scenario: "Aircraft maintenance hangar", yourRole: "Journalism student", botRole: "Aircraft mechanic" },
  
  // Religious & Spiritual
  { id: 216, scenario: "Interfaith dialogue center", yourRole: "Person exploring spirituality", botRole: "Interfaith coordinator" },
  { id: 217, scenario: "Spiritual retreat center", yourRole: "Stressed professional", botRole: "Spiritual retreat leader" },
  { id: 218, scenario: "Religious pilgrimage site", yourRole: "Pilgrim visitor", botRole: "Site guardian" },
  { id: 219, scenario: "Meditation teacher training", yourRole: "Aspiring teacher", botRole: "Master meditation instructor" },
  { id: 220, scenario: "Seminary school", yourRole: "Seminary student", botRole: "Religious studies professor" },
  
  // Underground & Alternative Culture
  { id: 221, scenario: "Underground music venue", yourRole: "Music fan", botRole: "Venue owner" },
  { id: 222, scenario: "Street art festival", yourRole: "Art enthusiast", botRole: "Graffiti artist" },
  { id: 223, scenario: "Punk rock record store", yourRole: "Young music lover", botRole: "Store owner" },
  { id: 224, scenario: "Underground poetry slam", yourRole: "Nervous first-time performer", botRole: "Slam poetry host" },
  { id: 225, scenario: "Alternative lifestyle expo", yourRole: "Curious mainstream visitor", botRole: "Alternative culture advocate" },
  
  // Historical Periods & Reenactment
  { id: 226, scenario: "Medieval fair", yourRole: "Modern visitor", botRole: "Medieval reenactor" },
  { id: 227, scenario: "Wild West show", yourRole: "Tourist", botRole: "Cowboy performer" },
  { id: 228, scenario: "Renaissance workshop", yourRole: "Art student", botRole: "Renaissance craftsperson" },
  { id: 229, scenario: "Victorian mansion tour", yourRole: "History buff", botRole: "Victorian era interpreter" },
  { id: 230, scenario: "Ancient civilization exhibit", yourRole: "School student", botRole: "Archaeology professor" },
  
  // Supernatural & Paranormal
  { id: 231, scenario: "Ghost hunting expedition", yourRole: "Skeptical participant", botRole: "Paranormal investigator" },
  { id: 232, scenario: "Psychic reading parlor", yourRole: "Curious client", botRole: "Psychic medium" },
  { id: 233, scenario: "UFO research center", yourRole: "Believer seeking answers", botRole: "UFO researcher" },
  { id: 234, scenario: "Haunted house investigation", yourRole: "Homeowner experiencing events", botRole: "Paranormal expert" },
  { id: 235, scenario: "Crystal healing workshop", yourRole: "Alternative healing seeker", botRole: "Crystal therapist" },
  
  // Competitive & Gaming
  { id: 236, scenario: "Chess tournament", yourRole: "Amateur chess player", botRole: "Chess grandmaster" },
  { id: 237, scenario: "Poker tournament", yourRole: "Novice player", botRole: "Professional poker player" },
  { id: 238, scenario: "Video game development studio", yourRole: "Gaming enthusiast", botRole: "Game developer" },
  { id: 239, scenario: "Board game café", yourRole: "Social gamer", botRole: "Game café owner" },
  { id: 240, scenario: "Esports training facility", yourRole: "Aspiring pro gamer", botRole: "Esports coach" },
  
  // Industrial & Manufacturing
  { id: 241, scenario: "Factory automation center", yourRole: "Engineering student", botRole: "Manufacturing engineer" },
  { id: 242, scenario: "Quality control laboratory", yourRole: "New inspector", botRole: "Quality assurance manager" },
  { id: 243, scenario: "Industrial design studio", yourRole: "Product inventor", botRole: "Industrial designer" },
  { id: 244, scenario: "Supply chain warehouse", yourRole: "Business student", botRole: "Logistics coordinator" },
  { id: 245, scenario: "3D printing workshop", yourRole: "Maker enthusiast", botRole: "3D printing specialist" },
  
  // Agricultural & Farming
  { id: 246, scenario: "Organic farm", yourRole: "City dweller learning", botRole: "Organic farmer" },
  { id: 247, scenario: "Agricultural research station", yourRole: "Environmental science student", botRole: "Agricultural researcher" },
  { id: 248, scenario: "Seed bank facility", yourRole: "Biology student", botRole: "Seed conservation scientist" },
  { id: 249, scenario: "Hydroponic greenhouse", yourRole: "Urban farming enthusiast", botRole: "Hydroponic specialist" },
  { id: 250, scenario: "Livestock veterinary clinic", yourRole: "Farmer with sick animals", botRole: "Large animal veterinarian" },
  
  // Media & Broadcasting
  { id: 251, scenario: "Radio station", yourRole: "Aspiring radio host", botRole: "Radio program director" },
  { id: 252, scenario: "Television news studio", yourRole: "Journalism intern", botRole: "News anchor" },
  { id: 253, scenario: "Podcast recording studio", yourRole: "First-time podcaster", botRole: "Podcast producer" },
  { id: 254, scenario: "Documentary film set", yourRole: "Subject being interviewed", botRole: "Documentary filmmaker" },
  { id: 255, scenario: "Social media agency", yourRole: "Small business owner", botRole: "Social media manager" },
  
  // Fashion & Beauty Industry
  { id: 256, scenario: "Fashion week backstage", yourRole: "Fashion student", botRole: "Fashion show coordinator" },
  { id: 257, scenario: "Modeling agency", yourRole: "Aspiring model", botRole: "Modeling agent" },
  { id: 258, scenario: "Cosmetics laboratory", yourRole: "Chemistry student", botRole: "Cosmetic chemist" },
  { id: 259, scenario: "Fashion magazine office", yourRole: "Intern", botRole: "Fashion editor" },
  { id: 260, scenario: "Luxury fashion boutique", yourRole: "Special occasion shopper", botRole: "Personal stylist" },
  
  // Environmental & Conservation
  { id: 261, scenario: "Wildlife rehabilitation center", yourRole: "Volunteer", botRole: "Wildlife rehabilitator" },
  { id: 262, scenario: "Environmental consulting firm", yourRole: "Corporation representative", botRole: "Environmental consultant" },
  { id: 263, scenario: "Renewable energy plant", yourRole: "Engineering student", botRole: "Renewable energy engineer" },
  { id: 264, scenario: "Conservation research station", yourRole: "Eco-tourism visitor", botRole: "Conservation biologist" },
  { id: 265, scenario: "Recycling facility", yourRole: "Environmental activist", botRole: "Recycling plant manager" },
  
  // Diplomatic & Political
  { id: 266, scenario: "United Nations headquarters", yourRole: "Model UN student", botRole: "UN diplomat" },
  { id: 267, scenario: "Political campaign office", yourRole: "Volunteer", botRole: "Campaign manager" },
  { id: 268, scenario: "City council meeting", yourRole: "Concerned citizen", botRole: "City councilperson" },
  { id: 269, scenario: "International trade office", yourRole: "Business owner", botRole: "Trade representative" },
  { id: 270, scenario: "Think tank research center", yourRole: "Policy student", botRole: "Policy researcher" },
  
  // Advanced Scientific Research
  { id: 271, scenario: "Particle physics laboratory", yourRole: "Physics student", botRole: "Particle physicist" },
  { id: 272, scenario: "Neuroscience research lab", yourRole: "Pre-med student", botRole: "Neuroscientist" },
  { id: 273, scenario: "Climate research station", yourRole: "Environmental journalist", botRole: "Climate scientist" },
  { id: 274, scenario: "Quantum computing lab", yourRole: "Computer science student", botRole: "Quantum researcher" },
  { id: 275, scenario: "Bioengineering facility", yourRole: "Biology graduate", botRole: "Biomedical engineer" },
  
  // Urban Development & Planning
  { id: 276, scenario: "Urban planning office", yourRole: "Community representative", botRole: "City planner" },
  { id: 277, scenario: "Smart city control center", yourRole: "Technology reporter", botRole: "Smart city coordinator" },
  { id: 278, scenario: "Public transportation planning", yourRole: "Daily commuter", botRole: "Transit planner" },
  { id: 279, scenario: "Green building certification", yourRole: "Architect", botRole: "Sustainability assessor" },
  { id: 280, scenario: "Historic preservation office", yourRole: "Property developer", botRole: "Historic preservation specialist" },
  
  // Specialized Security & Intelligence
  { id: 281, scenario: "Cybersecurity firm", yourRole: "Company IT manager", botRole: "Cybersecurity expert" },
  { id: 282, scenario: "Private investigation office", yourRole: "Client with missing person", botRole: "Private investigator" },
  { id: 283, scenario: "Corporate security consultation", yourRole: "Business executive", botRole: "Security consultant" },
  { id: 284, scenario: "Digital forensics lab", yourRole: "Law enforcement trainee", botRole: "Digital forensics expert" },
  { id: 285, scenario: "Risk assessment firm", yourRole: "Insurance company rep", botRole: "Risk analyst" },
  
  // Energy & Utilities
  { id: 286, scenario: "Nuclear power plant", yourRole: "Engineering student", botRole: "Nuclear engineer" },
  { id: 287, scenario: "Solar panel installation", yourRole: "Homeowner", botRole: "Solar energy installer" },
  { id: 288, scenario: "Wind farm facility", yourRole: "Environmental reporter", botRole: "Wind energy technician" },
  { id: 289, scenario: "Electric grid control center", yourRole: "Public utilities student", botRole: "Grid operator" },
  { id: 290, scenario: "Energy efficiency audit", yourRole: "Building owner", botRole: "Energy auditor" },
  
  // Final Specialized Scenarios
  { id: 291, scenario: "Space mission control", yourRole: "Aerospace intern", botRole: "Mission controller" },
  { id: 292, scenario: "Deep sea research vessel", yourRole: "Marine science student", botRole: "Deep sea explorer" },
  { id: 293, scenario: "Artificial intelligence ethics board", yourRole: "Tech company representative", botRole: "AI ethics expert" },
  { id: 294, scenario: "Disaster recovery command center", yourRole: "Emergency management student", botRole: "Disaster coordinator" },
  { id: 295, scenario: "International space station", yourRole: "Space journalist", botRole: "Astronaut" },
  { id: 296, scenario: "Cryogenic preservation facility", yourRole: "Medical student", botRole: "Cryonics specialist" },
  { id: 297, scenario: "Underwater research habitat", yourRole: "Ocean explorer", botRole: "Aquanaut researcher" },
  { id: 298, scenario: "Biomimetics laboratory", yourRole: "Innovation student", botRole: "Biomimetics researcher" },
  { id: 299, scenario: "Telepresence surgery center", yourRole: "Medical technology student", botRole: "Remote surgery specialist" },
  { id: 300, scenario: "Consciousness research institute", yourRole: "Philosophy student", botRole: "Consciousness researcher" }
];

// JWT-fetch helper for Gemini endpoints
async function fetchWithJwt(url: string, options: any = {}) {
  let token = await getValidJwt();
  options.headers = { ...(options.headers || {}), Authorization: `Bearer ${token}` };
  let resp = await fetch(url, options);
  if (resp.status === 401) {
    token = await getValidJwt(true);
    options.headers.Authorization = `Bearer ${token}`;
    resp = await fetch(url, options);
  }
  return resp;
}

// Helper function to get random voice by gender
function getRandomVoiceByGender(gender: 'male' | 'female'): string {
  const enConfig = GOOGLE_TTS_CHIRP_CODES['en'];
  const voices = enConfig.voices.filter(v => v.gender.toLowerCase() === gender.toLowerCase());
  
  if (voices.length === 0) {
    return enConfig.voices[Math.floor(Math.random() * enConfig.voices.length)].name;
  }
  
  return voices[Math.floor(Math.random() * voices.length)].name;
}

// Helper function to translate content to ALL native languages
async function translateToAllLanguages(text: string, type: 'scenario' | 'role' | 'tags'): Promise<Record<string, any>> {
  const translations: Record<string, any> = {};
  
  const translatePromises = NATIVE_LANGUAGES.map(async (lang) => {
    if (lang.code === 'en') {
      if (type === 'tags') {
        translations[lang.code] = Array.isArray(text) ? text : [text];
      } else {
        translations[lang.code] = text;
      }
      return;
    }
    
    try {
      let prompt = '';
      if (type === 'scenario') {
        prompt = `Translate this roleplay scenario name to ${lang.label} (${lang.code}). Keep it short, intuitive, and natural. Only return the translation, no extra text: "${text}"`;
      } else if (type === 'role') {
        prompt = `Translate this roleplay character role to ${lang.label} (${lang.code}). Keep it concise and natural. Only return the translation, no extra text: "${text}"`;
      } else if (type === 'tags') {
        const tagsArray = Array.isArray(text) ? text : [text];
        prompt = `Translate these tags to ${lang.label} (${lang.code}). Return as comma-separated values, keeping them extremely concise: ${tagsArray.join(', ')}`;
      }
      
      const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      
      const data = await response.json();
      const result = (data.reply || data.answer || '').trim();
      
      if (type === 'tags') {
        translations[lang.code] = result.split(',').map((tag: string) => tag.trim()).filter(Boolean);
      } else {
        translations[lang.code] = result;
      }
    } catch (error) {
      console.error(`Failed to translate to ${lang.code}:`, error);
      if (type === 'tags') {
        translations[lang.code] = Array.isArray(text) ? text : [text];
      } else {
        translations[lang.code] = text;
      }
    }
  });
  
  await Promise.all(translatePromises);
  
  const missingLanguages = NATIVE_LANGUAGES.filter(lang => !translations[lang.code]);
  if (missingLanguages.length > 0) {
    console.warn(`Missing translations for languages: ${missingLanguages.map(l => l.code).join(', ')}`);
    missingLanguages.forEach(lang => {
      if (type === 'tags') {
        translations[lang.code] = Array.isArray(text) ? text : [text];
      } else {
        translations[lang.code] = text;
      }
    });
  }
  
  return translations;
}

const CommonScenarios = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [generatingId, setGeneratingId] = useState<number | null>(null);
  const [userId, setUserId] = useState<string>('');
  const [selectedSet, setSelectedSet] = useState<'first' | 'second' | 'third' | 'all'>('all');
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
  }>({
    title: '',
    text: '',
    type: 'info'
  });

  // Get user ID
  useEffect(() => {
    const getUserId = async () => {
      try {
        const user = await account.get();
        setUserId(user.$id);
      } catch (error) {
        console.error('Failed to get user ID:', error);
      }
    };
    getUserId();
  }, []);

  // Filter scenarios based on search query and selected set
  const filteredScenarios = SCENARIO_TEMPLATES.filter(template => {
    // First filter by set
    let inSelectedSet = true;
    if (selectedSet === 'first') {
      inSelectedSet = template.id <= 100;
    } else if (selectedSet === 'second') {
      inSelectedSet = template.id > 100 && template.id <= 200;
    } else if (selectedSet === 'third') {
      inSelectedSet = template.id > 200 && template.id <= 300;
    }
    
    // Then filter by search query
    const matchesSearch = template.scenario.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.yourRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.botRole.toLowerCase().includes(searchQuery.toLowerCase());
    
    return inSelectedSet && matchesSearch;
  });

  const generateScenario = async (template: typeof SCENARIO_TEMPLATES[0]) => {
    if (!userId) {
      setAlertConfig({
        title: 'Authentication Required',
        text: 'Please log in to generate scenarios.',
        type: 'error'
      });
      setShowAlert(true);
      return;
    }

    setGeneratingId(template.id);

    try {
      // Step 1: Generate only gender and tags with AI (keep original scenario and roles)
      const genderAndTagsPrompt = `You are helping with a roleplay scenario. Based on the roles provided, determine appropriate genders and generate relevant tags.

Scenario: "${template.scenario}"
Your Role: "${template.yourRole}" 
Bot Role: "${template.botRole}"

Generate ONLY the following in JSON format:
{
  "bot_gender": "male or female (choose based on role context or randomly if unclear)",
  "your_gender": "male or female (choose based on role context or randomly if unclear)",
  "tags": ["tag1", "tag2", "tag3"] // 3-5 extremely concise tags describing context/setting/theme
}

Important:
- Choose gender logically based on roles, or randomly if not specified
- Tags must be extremely concise (1-2 words each) describing the scenario context`;

      const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: genderAndTagsPrompt }),
      });

      const data = await response.json();
      const output = data.reply || data.answer || '';
      
      let aiGenerated;
      try {
        const cleaned = output.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
        aiGenerated = JSON.parse(cleaned);
      } catch (parseError) {
        throw new Error('Failed to parse AI response for gender and tags');
      }

      // Validate AI generated fields
      if (!aiGenerated.bot_gender || !aiGenerated.your_gender || !Array.isArray(aiGenerated.tags)) {
        throw new Error('AI response missing required gender or tags fields');
      }

      // Use original template data for scenario and roles (they're already professional)
      const scenarioData = {
        scenario: template.scenario,
        your_role: template.yourRole,
        bot_role: template.botRole,
        bot_gender: aiGenerated.bot_gender,
        your_gender: aiGenerated.your_gender,
        tags: aiGenerated.tags
      };

      // Step 2: Generate ALL translations concurrently
      const [scenarioTranslations, yourRoleTranslations, botRoleTranslations, tagsTranslations] = await Promise.all([
        translateToAllLanguages(scenarioData.scenario, 'scenario'),
        translateToAllLanguages(scenarioData.your_role, 'role'),
        translateToAllLanguages(scenarioData.bot_role, 'role'),
        translateToAllLanguages(scenarioData.tags, 'tags')
      ]);

      // Step 3: Assign voice labels based on gender
      const botVoice = getRandomVoiceByGender(scenarioData.bot_gender);
      const yourVoice = getRandomVoiceByGender(scenarioData.your_gender);

      // Step 4: Validate ALL data is complete
      const requiredFields = [
        scenarioData.scenario,
        scenarioData.your_role,
        scenarioData.bot_role,
        scenarioData.bot_gender,
        scenarioData.your_gender,
        scenarioData.tags,
        scenarioTranslations,
        yourRoleTranslations,
        botRoleTranslations,
        tagsTranslations,
        botVoice,
        yourVoice
      ];

      const hasEmptyFields = requiredFields.some(field => {
        if (Array.isArray(field)) return field.length === 0;
        if (typeof field === 'object') {
          const keys = Object.keys(field);
          return keys.length !== NATIVE_LANGUAGES.length || keys.some(key => !field[key]);
        }
        return !field || field.toString().trim() === '';
      });

      if (hasEmptyFields) {
        throw new Error('Failed to generate complete scenario data with all translations. Please try again.');
      }

      // Step 5: Save to database
      if (APPWRITE_RESOURCE_DATABASE_ID && APPWRITE_ROLEPLAY_COLLECTION_ID) {
        const docId = ID.unique();
        
        // Convert translation objects to arrays with language codes for Appwrite
        const scenarioTranslateArray = Object.entries(scenarioTranslations).map(([lang, text]) => `${lang}:${text}`);
        const yourRoleTranslateArray = Object.entries(yourRoleTranslations).map(([lang, text]) => `${lang}:${text}`);
        const botRoleTranslateArray = Object.entries(botRoleTranslations).map(([lang, text]) => `${lang}:${text}`);
        
        // For tags, create language-prefixed strings for each tag
        const tagsTranslateArray = Object.entries(tagsTranslations).flatMap(([lang, tags]) => 
          tags.map((tag: string) => `${lang}:${tag}`)
        );

        const docData = {
          scenario: scenarioData.scenario,
          your_role: scenarioData.your_role,
          bot_role: scenarioData.bot_role,
          scenario_translate: scenarioTranslateArray,
          your_role_translate: yourRoleTranslateArray,
          bot_role_translate: botRoleTranslateArray,
          bot_gender: scenarioData.bot_gender,
          bot_voice: botVoice,
          your_gender: scenarioData.your_gender,
          your_voice: yourVoice,
          tags: scenarioData.tags,
          tags_translate: tagsTranslateArray,
          private: false, // All template scenarios are public
          creator: userId,
        };

        await databases.createDocument(
          APPWRITE_RESOURCE_DATABASE_ID,
          APPWRITE_ROLEPLAY_COLLECTION_ID,
          docId,
          docData
        );

        console.log(`Successfully created scenario: ${scenarioData.scenario}`);
        
        setAlertConfig({
          title: 'Scenario Created!',
          text: `"${scenarioData.scenario}" has been successfully created and is ready to use.`,
          type: 'success'
        });
        setShowAlert(true);
      } else {
        throw new Error('Missing database configuration');
      }
    } catch (error: any) {
      console.error('Scenario generation error:', error);
      setAlertConfig({
        title: 'Generation Failed',
        text: error instanceof Error ? error.message : 'Failed to generate scenario. Please try again.',
        type: 'error'
      });
      setShowAlert(true);
    } finally {
      setGeneratingId(null);
    }
  };

  const renderScenario = ({ item }: { item: typeof SCENARIO_TEMPLATES[0] }) => (
    <View className="bg-white mx-4 mb-3 rounded-xl border border-gray-100 shadow-sm">
      <View className="p-4">
        <Text className="text-lg font-bold text-gray-900 mb-2">{item.scenario}</Text>
        
        <View className="mb-3">
          <Text className="text-sm text-gray-600 mb-1">
            <Text className="font-semibold">Your role:</Text> {item.yourRole}
          </Text>
          <Text className="text-sm text-gray-600">
            <Text className="font-semibold">Bot role:</Text> {item.botRole}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => generateScenario(item)}
          disabled={generatingId === item.id}
          className={`flex-row items-center justify-center py-3 px-4 rounded-lg ${
            generatingId === item.id ? 'bg-gray-300' : 'bg-indigo-600'
          }`}
        >
          {generatingId === item.id ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Sparkles size={18} color="white" strokeWidth={2} />
          )}
          <Text className="text-white font-semibold ml-2">
            {generatingId === item.id ? 'Generating...' : 'Generate Scene'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-50">
      <SecondaryHeader
        icon={require('@/assets/features/roleplay.png')}
        label="Common Scenarios"
        onBackPress={() => router.back()}
      />
      
      {/* Set Filter Buttons */}
      <View className="px-4 py-3 bg-white border-b border-gray-100">
        <View className="bg-gray-100 rounded-xl p-1">
          {/* First Row */}
          <View className="flex-row mb-1">
            <TouchableOpacity
              onPress={() => setSelectedSet('all')}
              className={`flex-1 py-2 px-2 mr-1 rounded-lg ${selectedSet === 'all' ? 'bg-indigo-600' : 'bg-transparent'}`}
            >
              <Text className={`text-center text-xs font-medium ${selectedSet === 'all' ? 'text-white' : 'text-gray-600'}`}>
                All Sets (300)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSelectedSet('first')}
              className={`flex-1 py-2 px-2 ml-1 rounded-lg ${selectedSet === 'first' ? 'bg-indigo-600' : 'bg-transparent'}`}
            >
              <Text className={`text-center text-xs font-medium ${selectedSet === 'first' ? 'text-white' : 'text-gray-600'}`}>
                Classic (1-100)
              </Text>
            </TouchableOpacity>
          </View>
          {/* Second Row */}
          <View className="flex-row">
            <TouchableOpacity
              onPress={() => setSelectedSet('second')}
              className={`flex-1 py-2 px-2 mr-1 rounded-lg ${selectedSet === 'second' ? 'bg-indigo-600' : 'bg-transparent'}`}
            >
              <Text className={`text-center text-xs font-medium ${selectedSet === 'second' ? 'text-white' : 'text-gray-600'}`}>
                Extended (101-200)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSelectedSet('third')}
              className={`flex-1 py-2 px-2 ml-1 rounded-lg ${selectedSet === 'third' ? 'bg-indigo-600' : 'bg-transparent'}`}
            >
              <Text className={`text-center text-xs font-medium ${selectedSet === 'third' ? 'text-white' : 'text-gray-600'}`}>
                Advanced (201-300)
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      <View className="px-4 py-3 bg-white border-b border-gray-200">
        <TextInput
          className="bg-gray-100 rounded-lg px-4 py-3 text-gray-900"
          placeholder="Search scenarios..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Text className="text-xs text-gray-500 mt-2 text-center">
          {filteredScenarios.length} scenarios available
        </Text>
      </View>

      <FlatList
        data={filteredScenarios}
        renderItem={renderScenario}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      />
      
      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
      />
    </View>
  );
};

export default CommonScenarios; 