/*!
 * The words every new word pool starts with. Mostly hand-picked from
 * pq-words (https://github.com/Pandaqi/pq-words), which comes with this license:
 *
 * MIT License
 *
 * Copyright (c) 2023 Pandaqi
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

export const LEVELS = ['easy', 'medium', 'hard'] as const;
export type Level = (typeof LEVELS)[number];

const WORDS: Record<Level, string> = {
  easy: `
    Actor, Airplane, Airport, Alarm Clock, Alien, Alligator, Ambulance, Amusement Park, Anchor,
    Angel, Ankle, Ant, Apartment, Apple, Apron, Aquarium, Aqueduct, Artist, Astronaut, Attic,
    Autumn, Avocado, Baby, Baby Monitor, Babysitter, Back, Backpack, Badminton, Bagel, Bagpipes,
    Baker, Bakery, Ballerina, Balloon, Bamboo, Banana, Band Aid, Banjo, Bank, Barber, Barn,
    Bartender, Baseball, Basement, Basket, Basketball, Bat, Bath, Bathroom, Battery, Beach, Bear,
    Beard, Beaver, Bed, Bedroom, Bee, Beer, Beetle, Belt, Bicycle, Bikini, Birthday, Blacksmith,
    Blanket, Boat, Bodybuilder, Bomb, Bone, Book, Bookshelf, Boot, Bottle, Bow, Bow Tie, Bowl,
    Bowling, Box, Boyfriend, Bracelet, Brain, Branch, Bread, Breakfast, Bride, Bridge, Briefcase,
    Broccoli, Broom, Bucket, Buffalo, Bull, Bulldozer, Bumper Cars, Bunk Bed, Burrito, Bus, Bus
    Driver, Bus Stop, Butter, Butterfly, Cabbage, Cactus, Cafeteria, Calculator, Calendar, Camel,
    Camera, Camp, Can Opener, Candle, Candy Cane, Cannon, Canyon, Cape, Car, Card, Carpet, Carrot,
    Cartoon, Casino, Castle, Cat, Caterpillar, Cauliflower, Cave, Caveman, Ceiling Fan, Celebrity,
    Cello, Chair, Chameleon, Champagne, Cheerleader, Cheese, Cheesecake, Cheetah, Chef, Cherry,
    Chess, Chewing Gum, Chicken, Chocolate, Church, Cinema, Cinnamon, Circus, Clarinet, Classroom,
    Cliff, Clock, Cloud, Clown, Coach, Coat, Cockroach, Coconut, Coffee, Comedian, Comic Book,
    Compass, Convenience Store, Cookie, Coral, Corn, Cotton Candy, Couch, Cow, Cowboy, Crab, Credit
    Card, Croissant, Crow, Crown, Cruise Ship, Cup, Cupcake, Curry, Curtain, Cycling, Darts, Deer,
    Dentist, Desert, Desk, Diamond, Diaper, Diary, Dice, Dictionary, Dinosaur, Dishwasher, Doctor,
    Dog, Doll, Dolphin, Donkey, Donut, Door, Dragon, Dragonfly, Drawer, Dream, Dress, Drum, Duck,
    Duster, Eagle, Ear, Earring, Earth, Earthquake, Eel, Egg, Elbow, Elementary School, Elephant,
    Elevator, Elf, Envelope, Eraser, Exam, Eye, Eyebrow, Factory, Fairy Tale, Falling Star, Farm,
    Farmer, Fart Cushion, Faucet, Ferry, Finger, Fire, Fire Engine, Firefighter, Fisherman, Flag,
    Flamingo, Flashlight, Flower, Flute, Fog, Football, Forest, Fork, Fountain, Fox, French Fries,
    Fried Chicken, Frisbee, Frog, Front Porch, Full Moon, Funeral, Furniture, Garage, Garbage,
    Garbage Truck, Garden, Garden Hose, Garlic, Ghost, Gift, Giraffe, Glasses, Glove, Goat, Goblin,
    Gold, Goldfish, Golf, Golf Course, Goodbye, Gorilla, Graduation, Grandma, Grandpa, Grape, Grass,
    Grasshopper, Graveyard, Grocery Store, Guinea Pig, Guitar, Gym, Gymnastics, Hail, Hair, Hair
    Dryer, Hair Salon, Hair Stylist, Hamburger, Hammer, Hammock, Hamster, Hand, Handcuffs, Harbor,
    Harp, Hat, Haunted House, Headache, Headphones, Heart, Hedgehog, Helicopter, Helmet, Hide and
    Seek, High Five, Highway, Hippo, Hockey, Holiday, Homework, Honey, Hoodie, Horse, Hospital, Hot
    Chocolate, Hot Dog, Hotel, House, Hug, Hummingbird, Ice, Ice Cream, Ice Cream Truck, Igloo,
    Internet, Island, Jacket, Jaguar, Jail, Jam, Janitor, Jeans, Jeep, Jellyfish, Joke, Jungle,
    Kangaroo, Karate, Kayak, Ketchup, Key, King, Kiss, Kitchen, Kite, Kiwi, Knee, Knife, Knight,
    Koala, Ladder, Ladybug, Lake, Lamp, Laptop, Lasagna, Laundry, Lawn Mower, Leaf, Leg, Lemon,
    Lemonade, Leopard, Letter, Library, Lifeguard, Light Bulb, Lighter, Lighthouse, Lightning,
    Lightsaber, Limousine, Lion, Lip, Lipstick, Living Room, Lizard, Llama, Lobster, Lock, Lollipop,
    Lunch, Lung, Macaroni, Magazine, Magic, Magician, Magnet, Maid, Mailbox, Mango, Mansion, Map,
    Mashed Potatoes, Mask, Mattress, Mechanic, Medal, Mermaid, Microphone, Milk, Minigolf, Mirror,
    Model, Mole, Money, Monkey, Monster, Moon, Mop, Mosque, Mosquito, Moth, Motorcycle, Mountain,
    Mountain Climber, Mouse, Mouth, Movie, Mud, Muffin, Mug, Muscle, Museum, Mushroom, Musician,
    Mustard, Nail Polish, Napkin, Neck, Necklace, Needle, Neighbor, Newspaper, Ninja, Noodles, Nose,
    Nun, Nurse, Oatmeal, Ocean, Octopus, Office, Olive, Olympics, Omelette, Onion, Orange, Ostrich,
    Oven, Owl, Paintbrush, Painting, Pajamas, Palace, Palm Tree, Pan, Pancake, Panda, Paper,
    Paperclip, Parrot, Party, Passport, Peach, Peanut, Pear, Pelican, Pen, Pencil, Penguin, Pepper,
    Pharmacy, Phone, Photograph, Photographer, Piano, Picnic, Pie, Pig, Pigeon, Pillow, Pilot,
    Pineapple, Ping Pong, Pirate, Pizza, Planet, Plate, Playground, Plumber, Pocket, Poem, Polar
    Bear, Police Officer, Popcorn, Popsicle, Post Office, Poster, Potato, Pretzel, Priest, Princess,
    Prison, Professor, Pudding, Pumpkin, Puppet, Purse, Puzzle, Pyramid, Queen, Rabbit, Radio, Rain,
    Rainbow, Raincoat, Rake, Raspberry, Rat, Refrigerator, Remote Control, Restaurant, Rhino, Rice,
    Ring, Ringtone, River, Robot, Rocket, Rocking Chair, Roller Coaster, Rollerblades, Roof,
    Rooster, Rope, Rose, Rubber Band, Sailboat, Sailor, Salad, Salmon, Salt, Sand, Sandcastle,
    Sandwich, Saxophone, Scarf, School, School Bus, Scientist, Scissors, Scooter, Scorpion, Screw,
    Seagull, Seahorse, Seashell, Seaweed, Seesaw, Shadow, Shampoo, Shark, Sheep, Shirt, Shoe,
    Shoelace, Shopping Cart, Shopping Mall, Shovel, Shower, Shrimp, Singer, Skateboard, Skeleton,
    Skiing, Skirt, Sky, Skyscraper, Sleep, Sleigh, Slide, Slippers, Smile, Smoke, Snail, Snake,
    Snow, Snowball Fight, Snowboard, Snowflake, Snowman, Soccer, Sock, Softball, Soldier, Song,
    Soup, Spa, Spaghetti, Spider, Spider Web, Sponge, Spoon, Spring, Spy, Squid, Squirrel, Stadium,
    Stage, Stairs, Starfish, Statue, Steak, Stingray, Stomach, Storm, Strawberry, Student,
    Submarine, Sugar, Suitcase, Summer, Summer Camp, Sun, Sunburn, Sunflower, Sunglasses, Sunrise,
    Superhero, Supermarket, Surfboard, Surfer, Sushi, Swan, Sweater, Swimming Pool, Swing, Sword,
    Table, Taco, Tank, Tattoo, Taxi, Tea, Tea Party, Teacher, Teapot, Teddy Bear, Teenager,
    Telephone, Television, Temple, Tennis, Tent, Theme Park, Thief, Thumb, Thunder, Ticket, Tiger,
    Tissue, Toast, Toe, Tofu, Toilet, Toilet Paper, Tomato, Tongue, Tooth, Toothbrush, Top Hat,
    Tornado, Tow Truck, Towel, Tower, Town Hall, Tractor, Traffic, Traffic Light, Train, Tram,
    Trampoline, Trash Can, Treasure, Treasure Map, Tree, Tree House, Truck, Trumpet, Tuba, Tulip,
    Tunnel, Turkey, Turtle, Twins, UFO, USB Drive, Umbrella, Unicorn, University, Vacuum Cleaner,
    Vampire, Vase, Viking, Violin, Volcano, Volleyball, Vulture, Waffle, Waiter, Wallet, Wallpaper,
    Walrus, Washing Machine, Water, Water Slide, Waterfall, Watermelon, Wave, Weatherman, Wedding,
    Wedding Cake, Wedding Ring, Weekend, Whale, Wheelchair, Whipped Cream, Whistle, Wig, Wind,
    Windmill, Window, Wine, Winter, Witch, Wizard, Wolf, Woodpecker, Worm, Wrench, Wrestling,
    Wristwatch, Xylophone, Yawn, Yo-Yo, Yoga, Yogurt, Zebra, Zipper, Zombie, Zoo, Zookeeper
  `,
  medium: `
    Accident, Accountant, Acrobat, Advertisement, Air Freshener, Airbag, Alley, Amazon River,
    Animation, Antarctica, Antelope, Applause, Archer, Architect, Armadillo, Armor, Attention,
    Audience, Avalanche, Badge, Balcony, Bandit, Banister, Bargain, Big Ben, Billboard, Billiards,
    Binoculars, Blackjack, Blimp, Blind Date, Blueprint, Bodyguard, Boomerang, Border, Botanical
    Gardens, Bouncer, Boutique, Broadcast, Brussels Sprouts, Budget, Bulletproof Vest, Bunker,
    Button, Cable, Campfire, Carnival, Carpenter, Cartwheel, Cathedral, Chain, Checkmate, Checkout,
    Chipmunk, Clockwork, Clue, Cobblestone, Cockpit, Cocoon, Colosseum, Community, Competition,
    Construction Site, Continent, Contract, Conversation, Costume, Cougar, Courthouse, Courtyard,
    Coyote, Cricket, Crosswalk, Crowbar, Crumb, Crutch, Crystal Ball, Cuckoo Clock, Culture, Dam,
    Darkness, Daydream, Deadline, Detective, Diploma, Discount, Disease, Divorce, Dock, Dominoes,
    Doormat, Drain, Drawbridge, Dust Bunny, Easter Island, Echo, Eclipse, Education, Eggplant,
    Eiffel Tower, Election, Electric Eel, Electricity, Embassy, Emerald, Energy, Escalator,
    Experiment, Extension Cord, Eye Patch, Falcon, Fencing, Ferret, Fingerprint, Fire Escape, Fire
    Hydrant, First Aid, Flea Market, Florist, Fortune, Fortune Cookie, Fossil, Freckles, Freedom,
    Frost, Fruit Cake, Fuse, Genius, Geyser, Ginger, Glacier, Glitter, Goal, Goalie, Golden Gate
    Bridge, Golf Cart, Government, Grand Canyon, Gravity, Great White Shark, Greenhouse,
    Handwriting, Hangover, Headline, Hearse, High Jump, History, Hollywood, Honeymoon, Hopscotch,
    Horizon, Horror, Hostel, Hourglass, Houseboat, Humidifier, Iceberg, Interior Designer, Intern,
    Intersection, Invitation, Ironing Board, Javelin, Jazz, Journal, Journalist, Journey, Judo,
    Jupiter, Karaoke, Komodo Dragon, Laboratory, Ladle, Landfill, Las Vegas, Laundromat, Lawyer,
    Leech, Lens, Leprechaun, Librarian, License Plate, Lie, Locksmith, Lodge, Loft, Logo, Lottery,
    Lovebirds, Luck, Lullaby, Lyrics, Mannequin, Margarine, Mars, Mascara, Mascot, Maze, Meerkat,
    Megaphone, Melody, Metronome, Microscope, Milky Way, Millionaire, Mime, Mint, Moat, Mold,
    Monument, Motel, Mount Everest, Mount Rushmore, Mouse Trap, Mule, Mussel, Nephew, Nest, Niagara
    Falls, Nightmare, North Pole, Northern Lights, Novel, Nursery, Oasis, Opera, Opera House, Orbit,
    Orchard, Orchestra, Outlet, Oyster, Palm Reader, Parachute, Parade, Parking Garage, Parsley,
    Password, Patchwork Quilt, Patio, Peasant, Perfume, Petting Zoo, Pharmacist, Piranha, Platypus,
    Plot, Podium, Pogo Stick, Politician, Pollen, Pollution, Polo, Ponytail, Portrait, Power Plant,
    Prairie, Prairie Dog, Prayer, Promise, Prune, Publisher, Puffin, Pulse, Punching Bag, Puppet
    Show, Python, Queen Bee, Quicksand, Radish, Raisin, Ranch, Receipt, Receptionist, Recipe,
    Referee, Reptile, Reward, Ribbon, Riddle, Rodeo, Roommate, Roulette, Roundabout, Safety Pin,
    Satellite, Saturn, Scarecrow, Screen, Scuba Diving, Search Engine, Secret, Secretary, Sheriff,
    Shipwreck, Shortcut, Shrine, Silo, Silver, Skill, Skunk, Slot Machine, Sloth, Space Station,
    Speed Bump, Spine, Squash, Stain, Standing Ovation, Statue of Liberty, Stilt, Stonehenge, Stork,
    Stranger, Stress, Stunt Double, Sumo Wrestler, Suntan, Surrender, Swamp, Swarm, Syrup, Tadpole,
    Taj Mahal, Talent, Tape Measure, Tarantula, Telescope, Tentacle, Thermometer, Throne, Tide,
    Tightrope, Time Machine, Toad, Toll Road, Torch, Tournament, Trap, Trapeze, Trophy, Tusk,
    Tweezers, Typewriter, Umpire, Upgrade, Valley, Vatican City, Vault, Vegetarian, Veil, Vein,
    Vending Machine, Venus, Veterinarian, Villain, Vinegar, Virus, Vitamins, Waiting Room, Warning,
    Wasabi, Watchtower, Wax, Weightlifting, Werewolf, Wish, Wishbone, Witness, Wombat, Woolly
    Mammoth, World Cup, Wrinkle, X-Ray, Yacht, Yak, Yeast, Yolk, Zero, Zucchini
  `,
  hard: `
    Algorithm, Alibi, Ancestor, Anchovy, Anxiety, Apathy, Archipelago, Archive, Aristocrat,
    Artifact, Atlantis, Auctioneer, Autobiography, Backbone, Bandwidth, Bankruptcy, Barbarian,
    Barcode, Bazaar, Bermuda Triangle, Bias, Biography, Botanist, Brandenburg Gate, Capitalism,
    Catacomb, Catalog, Caviar, Certificate, Chandelier, Chinchilla, Cliché, Colleague, Comfort Zone,
    Communication, Condensation, Confusion, Consultant, Conveyor Belt, Courage, Credit, Criticism,
    Crypt, Curator, Dead Sea, Debt, Decade, Decision, Democracy, Detour, Dialogue, Difficulty,
    Documentary, Déjà Vu, Economist, Emotion, Encore, Entrepreneur, Equator, Eureka, Evolution,
    Fame, Fashion, Fiction, Fjord, Forever, Formula, Genre, Gossip, Gratitude, Great Barrier Reef,
    Historian, Hologram, Horseradish, Hypnotist, Hypothesis, Identity Crisis, Independence,
    Inflation, Influencer, Insulation, Insurance, Itinerary, Jackal, Jet Lag, Jury, Knowledge,
    Landlord, Layover, Leadership, Leisure, Liberty, Loch Ness, Loyalty, Lynx, Machu Picchu,
    Metaphor, Monastery, Mortgage, Mythology, Narrator, Negotiation, Nostalgia, Nuclear Reactor,
    Observatory, Opossum, Opportunity, Origami, Oxygen, Pagoda, Paleontologist, Parasite, Parody,
    Penalty, Pendulum, Peninsula, Periscope, Permission, Phantom, Pheasant, Philosopher, Physical
    Therapist, Pincushion, Pompeii, Population, Pothole, Power, Prism, Protagonist, Protest,
    Psychologist, Pun, Quarantine, Quill, Quiver, Radiation, Raffle, Recognition, Reflection,
    Refund, Rehearsal, Relationship, Relay, Reputation, Reservoir, Revenge, Revolution, Rhythm,
    Ringleader, Rust, Scapegoat, Scar Tissue, Scoundrel, Seasoning, Second Thoughts, Secret Admirer,
    Sequel, Shipyard, Silence, Silhouette, Smuggler, Society, Soul, Soundtrack, Speech Therapist,
    Stethoscope, Stockbroker, Storyboard, Stowaway, Strategy, Subscriber, Suggestion, Supernova,
    Supervisor, Survey, Symbol, Symmetry, Symphony, Tapeworm, Teaser, Technology, Tempo, Tension,
    Territory, Thermostat, Thumbnail, Time Zone, Totem, Tradition, Translator, Trebuchet, Triathlon,
    Trigger, Trust, Tundra, Turmeric, Underpass, Used Car Salesman, Varnish, Ventriloquist,
    Vibration, Vision, Voltage, Wallflower, Wealth, Wetland, Whiplash, Whirlpool, Wisdom, Wolverine,
    Yardstick
  `,
};

const levels = new Map<string, Level>();
const words: string[] = [];
for (const level of LEVELS) {
  for (const entry of WORDS[level].split(',')) {
    const word = entry.trim().replace(/\s+/g, ' ');
    levels.set(word.toLowerCase(), level);
    words.push(word);
  }
}

/** Sorted, so that the word pool is easy to look through. */
export const STARTER_WORDS: string[] = words.sort((a, b) => a.localeCompare(b));

/** Words that people added themselves have no level. */
export const levelOf = (word: string): Level | undefined => levels.get(word.toLowerCase());

/** The words to play with. People's own words are always in. */
export const wordsAtLevels = (pool: string[], chosen: readonly Level[]): string[] =>
  pool.filter(word => {
    const level = levelOf(word);
    return !level || chosen.includes(level);
  });
