export interface Airport {
  name: string;
  city: string;
  country: string;
  iata: string;
}

const airports: Airport[] = [
  // USA
  { name: "John F. Kennedy International", city: "New York", country: "United States", iata: "JFK" },
  { name: "Los Angeles International", city: "Los Angeles", country: "United States", iata: "LAX" },
  { name: "O'Hare International", city: "Chicago", country: "United States", iata: "ORD" },
  { name: "Hartsfield-Jackson Atlanta International", city: "Atlanta", country: "United States", iata: "ATL" },
  { name: "San Francisco International", city: "San Francisco", country: "United States", iata: "SFO" },
  { name: "Dallas/Fort Worth International", city: "Dallas", country: "United States", iata: "DFW" },
  { name: "Miami International", city: "Miami", country: "United States", iata: "MIA" },
  { name: "Newark Liberty International", city: "Newark", country: "United States", iata: "EWR" },
  { name: "Seattle-Tacoma International", city: "Seattle", country: "United States", iata: "SEA" },
  { name: "George Bush Intercontinental", city: "Houston", country: "United States", iata: "IAH" },
  { name: "Washington Dulles International", city: "Washington", country: "United States", iata: "IAD" },
  { name: "Boston Logan International", city: "Boston", country: "United States", iata: "BOS" },
  { name: "Denver International", city: "Denver", country: "United States", iata: "DEN" },
  { name: "Orlando International", city: "Orlando", country: "United States", iata: "MCO" },
  { name: "Minneapolis-Saint Paul International", city: "Minneapolis", country: "United States", iata: "MSP" },
  { name: "Philadelphia International", city: "Philadelphia", country: "United States", iata: "PHL" },
  { name: "Detroit Metropolitan Wayne County", city: "Detroit", country: "United States", iata: "DTW" },
  // Canada
  { name: "Toronto Pearson International", city: "Toronto", country: "Canada", iata: "YYZ" },
  { name: "Vancouver International", city: "Vancouver", country: "Canada", iata: "YVR" },
  { name: "Montréal-Pierre Elliott Trudeau International", city: "Montreal", country: "Canada", iata: "YUL" },
  { name: "Calgary International", city: "Calgary", country: "Canada", iata: "YYC" },
  { name: "Edmonton International", city: "Edmonton", country: "Canada", iata: "YEG" },
  { name: "Ottawa Macdonald-Cartier International", city: "Ottawa", country: "Canada", iata: "YOW" },
  // India
  { name: "Indira Gandhi International", city: "Delhi", country: "India", iata: "DEL" },
  { name: "Chhatrapati Shivaji Maharaj International", city: "Mumbai", country: "India", iata: "BOM" },
  { name: "Kempegowda International", city: "Bangalore", country: "India", iata: "BLR" },
  { name: "Rajiv Gandhi International", city: "Hyderabad", country: "India", iata: "HYD" },
  { name: "Chennai International", city: "Chennai", country: "India", iata: "MAA" },
  { name: "Netaji Subhas Chandra Bose International", city: "Kolkata", country: "India", iata: "CCU" },
  { name: "Sardar Vallabhbhai Patel International", city: "Ahmedabad", country: "India", iata: "AMD" },
  { name: "Cochin International", city: "Kochi", country: "India", iata: "COK" },
  { name: "Pune Airport", city: "Pune", country: "India", iata: "PNQ" },
  { name: "Goa International", city: "Goa", country: "India", iata: "GOI" },
  { name: "Jaipur International", city: "Jaipur", country: "India", iata: "JAI" },
  { name: "Lucknow Airport", city: "Lucknow", country: "India", iata: "LKO" },
  { name: "Sri Guru Ram Dass Jee International", city: "Amritsar", country: "India", iata: "ATQ" },
  { name: "Chandigarh International", city: "Chandigarh", country: "India", iata: "IXC" },
  // UK
  { name: "London Heathrow", city: "London", country: "United Kingdom", iata: "LHR" },
  { name: "London Gatwick", city: "London", country: "United Kingdom", iata: "LGW" },
  { name: "Manchester Airport", city: "Manchester", country: "United Kingdom", iata: "MAN" },
  { name: "Birmingham Airport", city: "Birmingham", country: "United Kingdom", iata: "BHX" },
  { name: "Edinburgh Airport", city: "Edinburgh", country: "United Kingdom", iata: "EDI" },
  // Middle East
  { name: "Dubai International", city: "Dubai", country: "United Arab Emirates", iata: "DXB" },
  { name: "Abu Dhabi International", city: "Abu Dhabi", country: "United Arab Emirates", iata: "AUH" },
  { name: "Hamad International", city: "Doha", country: "Qatar", iata: "DOH" },
  { name: "King Abdulaziz International", city: "Jeddah", country: "Saudi Arabia", iata: "JED" },
  { name: "Bahrain International", city: "Bahrain", country: "Bahrain", iata: "BAH" },
  { name: "Muscat International", city: "Muscat", country: "Oman", iata: "MCT" },
  { name: "Kuwait International", city: "Kuwait City", country: "Kuwait", iata: "KWI" },
  // Asia
  { name: "Singapore Changi", city: "Singapore", country: "Singapore", iata: "SIN" },
  { name: "Suvarnabhumi", city: "Bangkok", country: "Thailand", iata: "BKK" },
  { name: "Hong Kong International", city: "Hong Kong", country: "Hong Kong", iata: "HKG" },
  { name: "Kuala Lumpur International", city: "Kuala Lumpur", country: "Malaysia", iata: "KUL" },
  { name: "Narita International", city: "Tokyo", country: "Japan", iata: "NRT" },
  { name: "Incheon International", city: "Seoul", country: "South Korea", iata: "ICN" },
  { name: "Ngurah Rai International", city: "Bali", country: "Indonesia", iata: "DPS" },
  { name: "Colombo Bandaranaike International", city: "Colombo", country: "Sri Lanka", iata: "CMB" },
  { name: "Tribhuvan International", city: "Kathmandu", country: "Nepal", iata: "KTM" },
  // Europe
  { name: "Charles de Gaulle", city: "Paris", country: "France", iata: "CDG" },
  { name: "Frankfurt Airport", city: "Frankfurt", country: "Germany", iata: "FRA" },
  { name: "Amsterdam Schiphol", city: "Amsterdam", country: "Netherlands", iata: "AMS" },
  { name: "Zürich Airport", city: "Zürich", country: "Switzerland", iata: "ZRH" },
  { name: "Rome Fiumicino", city: "Rome", country: "Italy", iata: "FCO" },
  { name: "Madrid Barajas", city: "Madrid", country: "Spain", iata: "MAD" },
  { name: "Istanbul Airport", city: "Istanbul", country: "Turkey", iata: "IST" },
  // Australia
  { name: "Sydney Kingsford Smith", city: "Sydney", country: "Australia", iata: "SYD" },
  { name: "Melbourne Airport", city: "Melbourne", country: "Australia", iata: "MEL" },
  // Africa
  { name: "O.R. Tambo International", city: "Johannesburg", country: "South Africa", iata: "JNB" },
  { name: "Jomo Kenyatta International", city: "Nairobi", country: "Kenya", iata: "NBO" },
];

export default airports;
