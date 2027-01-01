/*!
 * The words every new word pool starts with. Hand-picked from pq-words
 * (https://github.com/Pandaqi/pq-words), except for the last group. pq-words
 * comes with this license:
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

const WORDS_BY_TOPIC = {
  'Animals': `
    Alligator, Ant, Bat, Bear, Beaver, Bee, Beetle, Buffalo, Bull, Butterfly, Camel, Cat,
    Caterpillar, Chameleon, Cheetah, Chicken, Cockroach, Cow, Crab, Crow, Deer, Dinosaur, Dog,
    Dolphin, Donkey, Dragonfly, Duck, Eagle, Eel, Elephant, Flamingo, Fox, Frog, Giraffe, Goat,
    Goldfish, Gorilla, Grasshopper, Guinea Pig, Hamster, Hedgehog, Hippo, Horse, Hummingbird,
    Jaguar, Jellyfish, Kangaroo, Koala, Ladybug, Leopard, Lion, Lizard, Llama, Lobster, Mole,
    Monkey, Mosquito, Moth, Mouse, Octopus, Ostrich, Owl, Panda, Parrot, Pelican, Penguin, Pig,
    Pigeon, Piranha, Platypus, Polar Bear, Rabbit, Rat, Rhino, Rooster, Salmon, Scorpion, Seagull,
    Seahorse, Shark, Sheep, Shrimp, Snail, Snake, Spider, Squid, Squirrel, Starfish, Stingray, Swan,
    Tiger, Turkey, Turtle, Vulture, Walrus, Whale, Wolf, Woodpecker, Worm, Zebra
  `,
  'Food and drink': `
    Apple, Avocado, Bagel, Banana, Beer, Bread, Broccoli, Burrito, Butter, Cabbage, Candy Cane,
    Carrot, Cauliflower, Champagne, Cheese, Cheesecake, Cherry, Chewing Gum, Chocolate, Cinnamon,
    Coconut, Coffee, Cookie, Corn, Cotton Candy, Croissant, Cupcake, Curry, Donut, Egg, French
    Fries, Fried Chicken, Garlic, Grape, Hamburger, Honey, Hot Chocolate, Hot Dog, Ice Cream, Jam,
    Ketchup, Kiwi, Lasagna, Lemon, Lemonade, Lollipop, Macaroni, Mango, Mashed Potatoes, Milk,
    Muffin, Mushroom, Mustard, Noodles, Oatmeal, Olive, Omelette, Onion, Orange, Pancake, Peach,
    Peanut, Pear, Pepper, Pie, Pineapple, Pizza, Popcorn, Popsicle, Potato, Pretzel, Pudding,
    Pumpkin, Raspberry, Rice, Salad, Salt, Sandwich, Soup, Spaghetti, Steak, Strawberry, Sugar,
    Sushi, Taco, Tea, Toast, Tofu, Tomato, Waffle, Water, Watermelon, Wedding Cake, Whipped Cream,
    Wine, Yogurt
  `,
  'Around the house': `
    Air Freshener, Alarm Clock, Aquarium, Baby Monitor, Backpack, Balloon, Band Aid, Basket, Bath,
    Battery, Bed, Blanket, Book, Bookshelf, Bottle, Bowl, Box, Briefcase, Broom, Bucket, Bunk Bed,
    Calculator, Calendar, Can Opener, Candle, Carpet, Ceiling Fan, Chair, Clock, Couch, Credit Card,
    Cup, Curtain, Desk, Diaper, Dictionary, Dishwasher, Door, Drawer, Duster, Envelope, Eraser,
    Extension Cord, Faucet, Flashlight, Fork, Furniture, Garbage, Garden Hose, Hair Dryer, Hammer,
    Hammock, Ironing Board, Key, Knife, Ladder, Lamp, Laptop, Laundry, Lawn Mower, Letter, Light
    Bulb, Lighter, Lock, Magnet, Mailbox, Map, Mattress, Microphone, Microscope, Mirror, Money, Mop,
    Mug, Nail Polish, Napkin, Needle, Newspaper, Oven, Paintbrush, Pan, Paper, Paperclip, Pen,
    Pencil, Perfume, Phone, Photograph, Pillow, Plate, Radio, Rake, Refrigerator, Remote Control,
    Rocking Chair, Rope, Rubber Band, Scissors, Screw, Shampoo, Shopping Cart, Shovel, Shower,
    Sponge, Spoon, Stairs, Suitcase, Table, Tape Measure, Teapot, Telephone, Television, Tissue,
    Toilet, Toilet Paper, Toothbrush, Towel, Trash Can, Typewriter, USB Drive, Umbrella, Vacuum
    Cleaner, Vase, Wallet, Washing Machine, Wheelchair, Window, Wrench
  `,
  'Clothes': `
    Apron, Belt, Bikini, Boot, Bow Tie, Bracelet, Cape, Coat, Crown, Dress, Earring, Eye Patch,
    Glasses, Glove, Handcuffs, Hat, Headphones, Helmet, Hoodie, Jacket, Jeans, Mask, Necklace,
    Pajamas, Parachute, Pocket, Purse, Raincoat, Ring, Scarf, Shirt, Shoe, Shoelace, Skirt,
    Slippers, Sock, Sunglasses, Sweater, Top Hat, Wedding Ring, Wig, Wristwatch, Zipper
  `,
  'Body': `
    Ankle, Back, Beard, Bone, Brain, Ear, Elbow, Eye, Eyebrow, Finger, Fingerprint, Freckles, Hair,
    Hand, Heart, Knee, Leg, Lip, Lung, Mouth, Muscle, Neck, Nose, Ponytail, Skeleton, Smile,
    Stomach, Tattoo, Thumb, Toe, Tongue, Tooth, Wrinkle
  `,
  'People and jobs': `
    Acrobat, Actor, Angel, Archer, Architect, Artist, Astronaut, Baby, Babysitter, Baker, Ballerina,
    Barber, Bartender, Blacksmith, Bodybuilder, Bodyguard, Boyfriend, Bride, Bus Driver, Caveman,
    Celebrity, Cheerleader, Chef, Clown, Comedian, Cowboy, Dentist, Doctor, Farmer, Firefighter,
    Fisherman, Grandma, Grandpa, Hair Stylist, Janitor, King, Knight, Lawyer, Librarian, Lifeguard,
    Magician, Maid, Mechanic, Mermaid, Millionaire, Mime, Model, Mountain Climber, Musician,
    Neighbor, Ninja, Nun, Nurse, Photographer, Pilot, Pirate, Plumber, Police Officer, Politician,
    Priest, Princess, Professor, Queen, Receptionist, Referee, Roommate, Sailor, Scientist,
    Secretary, Sheriff, Soldier, Spy, Student, Sumo Wrestler, Superhero, Surfer, Teacher, Teenager,
    Thief, Twins, Veterinarian, Viking, Waiter, Weatherman, Zookeeper
  `,
  'Places': `
    Airport, Amusement Park, Apartment, Aqueduct, Attic, Bakery, Bank, Barn, Basement, Bathroom,
    Beach, Bedroom, Bridge, Cafeteria, Camp, Casino, Castle, Church, Cinema, Circus, Classroom,
    Construction Site, Convenience Store, Courthouse, Elementary School, Elevator, Embassy,
    Escalator, Factory, Farm, Fire Escape, Fountain, Front Porch, Garage, Garden, Golf Course,
    Graveyard, Grocery Store, Gym, Hair Salon, Harbor, Haunted House, Highway, Hospital, Hotel,
    House, Igloo, Jail, Kitchen, Laboratory, Laundromat, Library, Lighthouse, Living Room, Mansion,
    Mosque, Museum, Nuclear Reactor, Office, Opera House, Palace, Parking Garage, Petting Zoo,
    Pharmacy, Playground, Post Office, Power Plant, Pyramid, Restaurant, Roller Coaster, Roof,
    School, Shopping Mall, Skyscraper, Spa, Stadium, Statue, Summer Camp, Supermarket, Swimming
    Pool, Temple, Tent, Theme Park, Tower, Town Hall, Tree House, Tunnel, University, Waiting Room,
    Windmill, Zoo
  `,
  'Nature': `
    Autumn, Bamboo, Branch, Cactus, Canyon, Cave, Cliff, Cloud, Coral, Desert, Diamond, Earth,
    Earthquake, Falling Star, Fire, Flower, Fog, Forest, Full Moon, Gold, Grass, Hail, Ice, Island,
    Jungle, Lake, Leaf, Lightning, Moon, Mountain, Mud, Ocean, Palm Tree, Planet, Prairie,
    Quicksand, Rain, Rainbow, River, Rose, Sand, Seashell, Seaweed, Shadow, Sky, Smoke, Snow,
    Snowflake, Snowman, Spider Web, Spring, Storm, Summer, Sun, Sunburn, Sunflower, Sunrise, Swamp,
    Thunder, Tornado, Tree, Tulip, Volcano, Waterfall, Wave, Wind, Winter
  `,
  'Travel and vehicles': `
    Airplane, Ambulance, Bicycle, Boat, Bulldozer, Bumper Cars, Bus, Bus Stop, Car, Cruise Ship,
    Ferry, Fire Engine, Garbage Truck, Golf Cart, Helicopter, Honeymoon, Ice Cream Truck, Jeep,
    Limousine, Motorcycle, Passport, Rocket, Sailboat, School Bus, Scooter, Shipwreck, Sleigh, Speed
    Bump, Submarine, Tank, Taxi, Ticket, Tow Truck, Tractor, Traffic Light, Train, Tram, Truck, UFO
  `,
  'Sports and games': `
    Badminton, Baseball, Basketball, Bowling, Card, Chess, Coach, Cricket, Cycling, Darts, Dice,
    Dominoes, Fencing, Football, Frisbee, Golf, Gymnastics, Hide and Seek, High Jump, Hockey, Judo,
    Karate, Kayak, Kite, Medal, Minigolf, Olympics, Ping Pong, Podium, Pogo Stick, Polo, Puzzle,
    Rodeo, Rollerblades, Sandcastle, Seesaw, Skateboard, Skiing, Slide, Slot Machine, Snowball
    Fight, Snowboard, Soccer, Softball, Squash, Surfboard, Swing, Tennis, Trampoline, Volleyball,
    Water Slide, Weightlifting, World Cup, Wrestling, Yo-Yo, Yoga
  `,
  'Music and stories': `
    Alien, Audience, Bagpipes, Banjo, Billboard, Camera, Cartoon, Cello, Clarinet, Comic Book,
    Diary, Doll, Dragon, Drum, Elf, Fairy Tale, Flute, Ghost, Goblin, Guitar, Harp, Jazz, Joke,
    Magazine, Megaphone, Monster, Movie, Opera, Orchestra, Painting, Piano, Poem, Poster, Puppet,
    Robot, Saxophone, Scarecrow, Singer, Song, Stage, Stunt Double, Teddy Bear, Time Machine,
    Treasure Map, Trumpet, Tuba, Unicorn, Vampire, Violin, Werewolf, Witch, Wizard, Xylophone,
    Zombie
  `,
  'Things that happen': `
    Accident, Anchor, Birthday, Blind Date, Bomb, Bow, Breakfast, Cannon, Compass, Crystal Ball,
    Cuckoo Clock, Daydream, Divorce, Dream, Election, Exam, Fart Cushion, Fire Hydrant, First Aid,
    Flag, Funeral, Gift, Goodbye, Graduation, Headache, High Five, Holiday, Homework, Hug, Internet,
    Kiss, Lightsaber, Lipstick, Lottery, Lovebirds, Lunch, Magic, Mascara, Nightmare, Party,
    Password, Picnic, Prison, Revolution, Ringtone, Satellite, Search Engine, Secret Admirer, Sleep,
    Standing Ovation, Sword, Tea Party, Traffic, Trap, Treasure, Wallpaper, Wedding, Weekend,
    Whistle, Yawn
  `,
  'Trickier ideas': `
    Ancestor, Anxiety, Apathy, Applause, Attention, Autobiography, Backbone, Bankruptcy, Bargain,
    Bias, Budget, Capitalism, Clue, Comfort Zone, Communication, Community, Competition, Confusion,
    Conversation, Courage, Credit, Criticism, Culture, Darkness, Deadline, Debt, Decade, Decision,
    Difficulty, Discount, Disease, Déjà Vu, Echo, Education, Electricity, Emotion, Energy,
    Entrepreneur, Eureka, Evolution, Fiction, Forever, Fortune, Freedom, Genius, Goal, Government,
    Gratitude, Gravity, History, Hypothesis, Identity Crisis, Independence, Inflation, Influencer,
    Insurance, Invitation, Jet Lag, Journey, Knowledge, Leadership, Leisure, Liberty, Lie, Loyalty,
    Luck, Metaphor, Mythology, Negotiation, Opportunity, Parody, Permission, Philosopher, Pollution,
    Population, Power, Prayer, Pun, Quarantine, Recipe, Recognition, Reflection, Relationship,
    Reward, Rhythm, Riddle, Second Thoughts, Shortcut, Skill, Society, Soul, Strategy, Stress,
    Suggestion, Surrender, Survey, Symmetry, Talent, Technology, Tension, Territory, Time Zone,
    Trust, Upgrade, Vision, Warning, Wealth, Wish, Zero
  `,
  'Trickier things': `
    Airbag, Algorithm, Archive, Artifact, Avalanche, Badge, Bandwidth, Banister, Binoculars,
    Blueprint, Boomerang, Bulletproof Vest, Button, Cable, Carnival, Catalog, Certificate, Chain,
    Clockwork, Cobblestone, Cocoon, Condensation, Contract, Crowbar, Crumb, Crutch, Diploma,
    Doormat, Drain, Dust Bunny, Eclipse, Emerald, Equator, Experiment, Formula, Frost, Fuse, Geyser,
    Glitter, Greenhouse, Handwriting, Hangover, Horizon, Humidifier, Insulation, Itinerary, Ladle,
    Landfill, Lens, License Plate, Logo, Mannequin, Metronome, Moat, Mold, Mortgage, Mouse Trap,
    Nest, Oasis, Orbit, Outlet, Oxygen, Patchwork Quilt, Pendulum, Periscope, Phantom, Pincushion,
    Pollen, Portrait, Prism, Pulse, Punching Bag, Quill, Quiver, Radiation, Receipt, Refund, Ribbon,
    Safety Pin, Scar Tissue, Screen, Shrine, Silhouette, Silver, Spine, Stain, Stilt, Suntan,
    Supernova, Swarm, Symbol, Telescope, Tentacle, Thermometer, Throne, Tide, Toll Road, Torch,
    Totem, Trebuchet, Trigger, Tusk, Tweezers, Varnish, Vault, Veil, Vein, Vibration, Vinegar,
    Virus, Voltage, Wax, Whiplash, Wishbone, X-Ray, Yardstick, Yeast
  `,
  'Trickier people': `
    Accountant, Aristocrat, Bandit, Barbarian, Botanist, Bouncer, Carpenter, Colleague, Consultant,
    Curator, Economist, Florist, Goalie, Historian, Interior Designer, Intern, Journalist,
    Leprechaun, Locksmith, Mascot, Nephew, Paleontologist, Palm Reader, Peasant, Pharmacist,
    Physical Therapist, Psychologist, Publisher, Ringleader, Scoundrel, Smuggler, Speech Therapist,
    Stockbroker, Stowaway, Stranger, Supervisor, Umpire, Used Car Salesman, Vegetarian, Witness
  `,
  'Trickier places and travel': `
    Alley, Archipelago, Balcony, Bazaar, Blimp, Border, Botanical Gardens, Boutique, Bunker,
    Cathedral, Checkout, Cockpit, Continent, Courtyard, Crosswalk, Crypt, Dam, Dock, Drawbridge,
    Fjord, Flea Market, Glacier, Hearse, Hostel, Houseboat, Intersection, Layover, Lodge, Loft,
    Monastery, Monument, Motel, Nursery, Observatory, Orchard, Pagoda, Patio, Peninsula, Ranch,
    Reservoir, Roundabout, Shipyard, Silo, Tundra, Underpass, Valley, Watchtower, Wetland, Yacht
  `,
  'Trickier animals and food': `
    Anchovy, Antelope, Armadillo, Brussels Sprouts, Caviar, Chinchilla, Chipmunk, Cougar, Coyote,
    Eggplant, Electric Eel, Falcon, Ferret, Fruit Cake, Ginger, Great White Shark, Horseradish,
    Jackal, Komodo Dragon, Leech, Lynx, Margarine, Meerkat, Mint, Mule, Mussel, Opossum, Oyster,
    Parsley, Pheasant, Prairie Dog, Prune, Puffin, Python, Queen Bee, Radish, Raisin, Reptile,
    Seasoning, Skunk, Sloth, Stork, Syrup, Tadpole, Tapeworm, Tarantula, Toad, Turmeric, Vitamins,
    Wasabi, Wolverine, Wombat, Woolly Mammoth, Yak, Yolk, Zucchini
  `,
  'Trickier media and play': `
    Advertisement, Animation, Billiards, Biography, Blackjack, Broadcast, Cartwheel, Checkmate,
    Cliché, Costume, Dialogue, Genre, Headline, Hopscotch, Horror, Javelin, Journal, Lyrics, Melody,
    Narrator, Novel, Penalty, Plot, Protagonist, Puppet Show, Raffle, Relay, Roulette, Scuba Diving,
    Storyboard, Subscriber, Symphony, Teaser, Tempo, Thumbnail, Tournament, Trapeze, Triathlon,
    Wallflower
  `,
  'Trickier landmarks': `
    Amazon River, Antarctica, Atlantis, Big Ben, Brandenburg Gate, Colosseum, Dead Sea, Easter
    Island, Eiffel Tower, Golden Gate Bridge, Grand Canyon, Great Barrier Reef, Hollywood, Jupiter,
    Las Vegas, Loch Ness, Machu Picchu, Mars, Milky Way, Mount Everest, Mount Rushmore, Niagara
    Falls, North Pole, Northern Lights, Pompeii, Saturn, Statue of Liberty, Stonehenge, Taj Mahal,
    Vatican City, Venus
  `,
  'Our own': `
    Alibi, Armor, Auctioneer, Barcode, Bermuda Triangle, Campfire, Catacomb, Chandelier, Conveyor
    Belt, Democracy, Detective, Detour, Documentary, Encore, Fame, Fashion, Fortune Cookie, Fossil,
    Gossip, Hologram, Hourglass, Hypnotist, Iceberg, Jury, Karaoke, Landlord, Lullaby, Maze,
    Nostalgia, Origami, Parade, Parasite, Pothole, Promise, Protest, Rehearsal, Reputation, Revenge,
    Rust, Scapegoat, Secret, Sequel, Silence, Soundtrack, Space Station, Stethoscope, Thermostat,
    Tightrope, Tradition, Translator, Trophy, Vending Machine, Ventriloquist, Villain, Whirlpool,
    Wisdom
  `,
};

/** Sorted, so that the word pool is easy to look through. */
export const STARTER_WORDS: string[] = Object.values(WORDS_BY_TOPIC)
  .flatMap(words => words.split(',').map(word => word.trim().replace(/\s+/g, ' ')))
  .sort((a, b) => a.localeCompare(b));
