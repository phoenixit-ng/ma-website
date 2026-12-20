// The school's own photographs, in gallery order: [name on the site, source file, category, alt text].
// Sources sit outside the repo in "manna school pics". `npm run photos` converts them to WebP.
const A = "New folder";
// Copies edited at the school's request: the bus and hall signs read "Manna Academy", not the old name.
const EDITED = "Edited (Manna Academy name)";
export const photoList = [
  ["campus-building-walkway", `${A} (7)/Building/Building-03.png`, "campus", "The main building, with a paved walkway and flower beds"],
  ["campus-building-front", `${A} (7)/Building/Building-02.png`, "campus", "Three floors of classrooms with blue window frames"],
  ["campus-entrance-garden", `${A} (8)/Entrance/Entrance-03.png`, "campus", "Front garden with benches and three flags flying"],
  ["campus-entrance-bench", `${A} (8)/Entrance/Entrance-02.png`, "campus", "A blue bench on the lawn near the entrance"],
  ["campus-flower-bed", `${A} (8)/Garden/Garden-02.png`, "campus", "Pink flowers around a rock garden"],
  ["campus-lawn", `${A} (8)/Lawn/Lawn-02.png`, "campus", "The lawn and flower beds, with covered seating behind"],
  ["campus-lawn-flowers", `${A}/Garden/Garden-03.png`, "campus", "Flowers beside the lawn and covered seating"],
  ["campus-side-garden", `${A} (7)/Garden/Garden-01.png`, "campus", "The side garden with blue benches and a young pine"],
  ["campus-garden-rocks", `${A} (7)/Garden-Details/Garden-Details-02.png`, "campus", "A young pine tree planted among rocks"],
  ["campus-parking", `${EDITED}/Parking-01.png`, "campus", "Covered parking bays with the school bus"],
  ["school-bus", `${EDITED}/School-Van-03.png`, "campus", "The school bus under a covered bay"],
  ["assembly-hall", `${EDITED}/Assembly-Hall-02.png`, "campus", "The assembly hall and its stepped stage"],
  ["assembly-hall-stage", `${EDITED}/Assembly-Hall-01.png`, "campus", "Sunlight across the assembly hall stage"],

  ["early-years-room", `${A}/Nursery/Nursery-01.png`, "early-years", "Early years room with play houses, a low table and small chairs"],
  ["early-years-play-mats", `${A}/Nursery/Nursery-03.png`, "early-years", "Play houses and coloured floor mats in the early years room"],
  ["playground-slide", `${A} (7)/Green-Slide/Green-Slide-02.png`, "early-years", "A green slide on the shaded playground"],
  ["playground-roundabout", `${A} (7)/Green-Slide/Green-Slide-03.png`, "early-years", "A horse roundabout on the shaded playground"],
  ["playground-climbing-frame", `${A} (7)/Orange-Slide/Orange-Slide-02.png`, "early-years", "Climbing frame with orange slides under a blue canopy"],
  ["playground-swings", `${A} (7)/Swings/Swings-02.png`, "early-years", "Swings and a slide on the playground"],
  ["playground-trampoline", `${A} (7)/Swings/Swings-03.png`, "early-years", "Netted trampoline, swings and a roundabout"],
  ["playground-table-tennis", `${A} (7)/Orange-Slide/Orange-Slide-03.png`, "early-years", "Table tennis beside the playground"],

  ["classroom-rows", `${A} (3)/Classroom/Classroom-02.png`, "classrooms", "Classroom with rows of desks, a whiteboard and a projector"],
  ["classroom-windows", `${A} (3)/Classroom/Classroom-03.png`, "classrooms", "Classroom desks beside large windows"],
  ["business-classroom", `${A} (5)/Business/Business-01.png`, "classrooms", "Business classroom with trade terms across a blue wall"],
  ["business-classroom-desks", `${A} (5)/Business/Business-03.png`, "classrooms", "Desks in the business classroom"],
  ["drawing-room", `${A} (6)/Drawing-Studio/Drawing-Studio-01.png`, "classrooms", "Drawing classroom with single desks and set squares"],
  ["drawing-set-square", `${A} (6)/Drawing-Tools/Drawing-Tools-03.png`, "classrooms", "A wooden set square on a drawing desk"],
  ["drawing-tools", `${A} (6)/Drawing-Tools/Drawing-Tools-02.png`, "classrooms", "Set squares and a ruler ready for a drawing lesson"],

  ["computer-room", `${A} (4)/Computer-Lab/Computer-Lab-03.png`, "computers", "Computer room with a circuit mural and desktop computers"],
  ["computer-room-side", `${A} (4)/Computer-Lab/Computer-Lab-01.png`, "computers", "Long desk and workstations in the computer room"],
  ["keyboard-wall", `${A} (4)/Keyboard-Wall/Keyboard-Wall-02.png`, "computers", "Computers below a giant keyboard on the wall"],
  ["keyboard-wall-side", `${A} (4)/Keyboard-Wall/Keyboard-Wall-03.png`, "computers", "A row of computers and stools beside the keyboard wall"],

  ["fashion-studio", `${A} (5)/Fashion/Fashion-03.png`, "trades", "Sewing machines along the mural in the fashion studio"],
  ["fashion-studio-table", `${A} (5)/Fashion/Fashion-01.png`, "trades", "Fabric on the cutting table in the fashion studio"],
  ["culinary-room", `${A} (5)/Culinary/Culinary-03.png`, "trades", "Culinary arts room with desks, a counter and a dining table"],
  ["culinary-dining", `${A} (5)/Dining/Dining-03.png`, "trades", "Sink, fridge and dining table in the culinary arts room"],
  ["haircraft-classroom", `${A} (5)/Haircraft-Classroom/Haircraft-Classroom-02.png`, "trades", "Haircraft classroom with a practice counter"],
  ["haircraft-salon", `${A} (5)/Salon/Salon-02.png`, "trades", "Practice heads and products in the haircraft salon"],
  ["haircraft-shelves", `${A} (5)/Salon-Details/Salon-Details-02.png`, "trades", "Hair products and books on the salon shelves"],
  ["footwear-workshop", `${A} (5)/Footwear/Footwear-03.png`, "trades", "Finished shoes and tools in the footwear workshop"],
  ["footwear-bench", `${A} (3)/Footwear/Footwear-03.png`, "trades", "Tools along the bench in the footwear workshop"],
  ["workshop-tools", `${A} (3)/Workshop-Tools/Workshop-Tools-01.png`, "trades", "Power tools on the workshop bench"],

  ["art-studio", `${A} (3)/Art-Studio/Art-Studio-02.png`, "arts", "Easels with paintings in the art studio"],
  ["art-studio-easels", `${A} (3)/Art-Studio/Art-Studio-03.png`, "arts", "Seaside paintings on easels in the art studio"],
  ["craft-model-house", `${A} (4)/Craft-Display/Craft-Display-02.png`, "arts", "Cardboard model houses and painted bowls on display"],
  ["craft-shelves", `${A} (4)/Easels/Easels-02.png`, "arts", "Pottery, baskets and model houses on the craft shelves"],
  ["handmade-cards", `${A} (4)/Handmade-Cards/Handmade-Cards-02.png`, "arts", "A row of handmade greeting cards"],
  ["photography-studio", `${A} (6)/Photography/Photography-01.png`, "arts", "Photography studio with lights, a backdrop and a work table"],
  ["photography-lighting", `${A} (6)/Photography/Photography-02.png`, "arts", "Softbox and umbrella light in the photography studio"],
  ["photography-set", `${A} (6)/Sofa-Wide/Sofa-Wide-02.png`, "arts", "Blue sofa and painted backdrop for portraits"],
  ["music-keyboards", `${A} (2)/Keyboards/Keyboards-02.png`, "arts", "Two keyboards in front of a music mural"],
  ["music-drums", `${A} (2)/Drums/Drums-02.png`, "arts", "A blue drum kit in the music room"],
  ["music-guitars", `${A} (2)/Guitars/Guitars-02.png`, "arts", "Four guitars in their cases"],

  ["basketball-court", `${A}/Basketball/Basketball-01.png`, "sport", "Basketball court with the Manna Academy building behind"],
  ["basketball-hoop", `${A}/Basketball/Basketball-02.png`, "sport", "Looking down the basketball court to the stand"],
  ["courtside-seats", `${A}/Courtside/Courtside-02.png`, "sport", "The basketball court from the stand"],
  ["grandstand", `${A}/Grandstand/Grandstand-02.png`, "sport", "The covered stand with purple and orange seats"],
  ["grandstand-view", `${A} (8)/Grandstand/Grandstand-02.png`, "sport", "The volleyball court seen from the stand"],
  ["volleyball-court", `${A} (8)/Sports-Court/Sports-Court-02.png`, "sport", "The marked volleyball and badminton court"],
  ["volleyball-net", `${A}/Net-Court/Net-Court-03.png`, "sport", "Close view of the net on the volleyball court"],
].map(([stem, file, category, alt]) => ({ stem, file, category, alt }));

// Photos that show pupils' faces. On 20 December 2026 the school confirmed that parents consented
// before these were taken. Set pupilConsent to false and run `npm run photos` to take them all down.
export const pupilConsent = true;
export const pupilPhotos = [
  ["graduation-caps", `${A} (9)/3-Caps-Raised/3-Caps-Raised-01.jpg`, "Graduates raising their caps"],
  ["graduation-celebration", `${A} (9)/2-Celebration/2-Celebration-01.jpg`, "Graduates celebrating outside the school"],
  ["graduation-class", `${A} (9)/6-Class-Portrait/6-Class-Portrait-01.jpg`, "The graduating class in white and blue gowns"],
  ["graduation-white-gowns", `${A} (9)/5-Graduates/5-Graduates-01.jpg`, "Graduates in white gowns"],
  ["nursery-graduation", `${A} (9)/1-Choir/1-Nursery Graduation-03 (2).jpg`, "Nursery pupils in yellow gowns at graduation"],
  ["pupils-presentation", `${A} (9)/4-Presentation/4-Presentation-01.jpg`, "Pupils presenting on stage"],
].map(([stem, file, alt]) => ({ stem, file, category: "events", alt }));

// Photo half of each share image. The gallery card takes three.
export const shareImages = {
  home: ["basketball-court"],
  about: ["campus-building-walkway"],
  academics: ["classroom-rows"],
  admissions: ["campus-entrance-garden"],
  contact: ["campus-building-front"],
  facilities: ["computer-room-side"],
  gallery: ["playground-slide", "fashion-studio", "art-studio"],
};
