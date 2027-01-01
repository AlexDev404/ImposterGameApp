/**
 * Questions for the rigged quiz. They stay on the server, so that nobody can
 * look up the answers in the browser. The right answer always comes first here;
 * the room shuffles them.
 */
export interface Question {
  text: string;
  answers: readonly string[];
}

const LINES = `
What is the capital of Australia? | Canberra | Sydney | Melbourne | Perth
What is the capital of Canada? | Ottawa | Toronto | Montreal | Vancouver
What is the capital of Turkey? | Ankara | Istanbul | Izmir | Antalya
What is the capital of Brazil? | Brasília | Rio de Janeiro | São Paulo | Salvador
What is the capital of New Zealand? | Wellington | Auckland | Christchurch | Hamilton
What is the capital of Morocco? | Rabat | Casablanca | Marrakesh | Fez
What is the capital of Switzerland? | Bern | Zurich | Geneva | Basel
Which is the smallest country in the world? | Vatican City | Monaco | San Marino | Liechtenstein
Which is the largest country by area? | Russia | Canada | China | United States
Which is the largest hot desert in the world? | Sahara | Arabian | Kalahari | Gobi
Which is the largest ocean? | Pacific | Atlantic | Indian | Arctic
Which country has the most time zones, counting its territories? | France | Russia | United States | China
Which U.S. state is the largest by area? | Alaska | Texas | California | Montana
Which country gave the Statue of Liberty to the United States? | France | United Kingdom | Spain | Italy
In which country is Machu Picchu? | Peru | Bolivia | Chile | Ecuador
In which country is Angkor Wat? | Cambodia | Thailand | Vietnam | Laos
Mount Kilimanjaro is in which country? | Tanzania | Kenya | Uganda | Ethiopia
Which river runs through Paris? | Seine | Rhône | Loire | Danube
Which river flows through the Grand Canyon? | Colorado | Mississippi | Rio Grande | Missouri
Which of these countries has no coastline? | Bolivia | Peru | Chile | Ecuador
Which country is shaped like a boot? | Italy | Greece | Portugal | Croatia
Which two continents does Istanbul sit on? | Europe and Asia | Asia and Africa | Europe and Africa | Just Asia
Which is the only English-speaking country in Central America? | Belize | Panama | Honduras | Costa Rica
On which Greek island would you find the palace of Knossos? | Crete | Rhodes | Corfu | Santorini
What color is the cross on the flag of Switzerland? | White | Red | Blue | Black
How many stars are on the flag of the United States? | 50 | 48 | 51 | 52
Which planet is the hottest? | Venus | Mercury | Mars | Jupiter
Which planet is the largest? | Jupiter | Saturn | Neptune | Uranus
Which planet spins on its side? | Uranus | Neptune | Saturn | Mars
How many planets are in our solar system? | 8 | 7 | 9 | 10
About how long does sunlight take to reach Earth? | 8 minutes | 8 seconds | 1 hour | 1 day
Who was the first person in space? | Yuri Gagarin | Neil Armstrong | Alan Shepard | John Glenn
Who was the second person to walk on the Moon? | Buzz Aldrin | Michael Collins | Alan Shepard | John Glenn
In what year did people first land on the Moon? | 1969 | 1965 | 1972 | 1959
What is the chemical symbol for gold? | Au | Ag | Go | Gd
What is the chemical symbol for iron? | Fe | Ir | In | I
Which gas makes up most of Earth's atmosphere? | Nitrogen | Oxygen | Carbon dioxide | Argon
Which metal is liquid at room temperature? | Mercury | Lead | Tin | Zinc
What is the hardest natural material? | Diamond | Steel | Granite | Quartz
Which is the lightest element? | Hydrogen | Helium | Lithium | Oxygen
What do you call a scientist who studies fossils? | Paleontologist | Archaeologist | Anthropologist | Geographer
At what temperature are Celsius and Fahrenheit the same? | −40 | 0 | −100 | 32
How many sides does a hexagon have? | 6 | 5 | 7 | 8
How many sides does a dodecagon have? | 12 | 10 | 20 | 15
Which of these is a prime number? | 97 | 91 | 87 | 93
What is the square root of 144? | 12 | 14 | 11 | 16
What is the only even prime number? | 2 | 4 | 6 | 8
What is 15% of 200? | 30 | 15 | 25 | 35
How many degrees are in a triangle's angles combined? | 180 | 360 | 90 | 270
How many bones does an adult human have? | 206 | 186 | 226 | 306
What is the largest organ of the human body? | Skin | Liver | Brain | Lungs
Where in the body is the smallest bone? | Ear | Nose | Little toe | Little finger
How many chambers does a human heart have? | 4 | 2 | 3 | 6
Which blood type is the universal red cell donor? | O negative | AB positive | A positive | B negative
Which vitamin does your skin make in sunlight? | Vitamin D | Vitamin C | Vitamin A | Vitamin B12
How many teeth does a full adult set have, with wisdom teeth? | 32 | 28 | 30 | 36
Where in the body is the femur? | Thigh | Arm | Neck | Foot
How many hearts does an octopus have? | 3 | 1 | 2 | 8
Which is the fastest land animal? | Cheetah | Lion | Pronghorn | Horse
Which is the largest animal ever known? | Blue whale | African elephant | Megalodon | Whale shark
Which mammal can truly fly? | Bat | Flying squirrel | Sugar glider | Flying lemur
Which bird is the largest? | Ostrich | Emu | Albatross | Condor
Which bird can fly backwards? | Hummingbird | Swallow | Kingfisher | Falcon
What is a group of lions called? | Pride | Pack | Herd | Flock
What is a group of crows called? | Murder | Parliament | Gaggle | Pack
What is a baby kangaroo called? | Joey | Kit | Cub | Calf
What color is a polar bear's skin? | Black | White | Pink | Brown
Which animal's fingerprints look most like a human's? | Koala | Raccoon | Panda | Otter
How many legs does a spider have? | 8 | 6 | 10 | 12
How many legs does a lobster have, counting its claws? | 10 | 8 | 6 | 12
What do pandas mostly eat? | Bamboo | Eucalyptus | Fish | Honey
Which of these animals lays eggs? | Platypus | Kangaroo | Armadillo | Dolphin
Which sea animal has no brain? | Jellyfish | Octopus | Shark | Seal
What is a female fox called? | Vixen | Doe | Sow | Hen
A tomato is, botanically speaking, a what? | Fruit | Vegetable | Root | Seed pod
Which of these is, botanically, a berry? | Banana | Strawberry | Raspberry | Blackberry
What is hummus mainly made of? | Chickpeas | Lentils | White beans | Eggplant
What is tofu made from? | Soybeans | Rice | Milk | Chickpeas
Which nut is used to make marzipan? | Almond | Hazelnut | Walnut | Cashew
Which spice comes from a crocus flower? | Saffron | Turmeric | Paprika | Cumin
From which country does the croissant's ancestor, the kipferl, come? | Austria | France | Italy | Belgium
Which country does feta cheese come from? | Greece | Italy | France | Spain
What is the main ingredient of guacamole? | Avocado | Lime | Green pepper | Cucumber
What is sushi rice seasoned with? | Vinegar | Soy sauce | Lemon juice | Sesame oil
Which fruit gives a piña colada its "piña"? | Pineapple | Coconut | Lime | Mango
Who painted the Mona Lisa? | Leonardo da Vinci | Michelangelo | Raphael | Botticelli
Who painted The Starry Night? | Vincent van Gogh | Claude Monet | Paul Cézanne | Edvard Munch
Who painted the ceiling of the Sistine Chapel? | Michelangelo | Leonardo da Vinci | Raphael | Donatello
Who painted Girl with a Pearl Earring? | Johannes Vermeer | Rembrandt | Frans Hals | Jan van Eyck
In which city is the Louvre? | Paris | London | Rome | Madrid
Who wrote Romeo and Juliet? | William Shakespeare | Charles Dickens | Jane Austen | John Milton
Who wrote Pride and Prejudice? | Jane Austen | Charlotte Brontë | Emily Brontë | Mary Shelley
Who wrote Frankenstein? | Mary Shelley | Bram Stoker | Edgar Allan Poe | H. G. Wells
Who wrote the novel 1984? | George Orwell | Aldous Huxley | Ray Bradbury | H. G. Wells
In the novel, who is Frankenstein? | The scientist | The monster | The castle | The assistant
Which author created Sherlock Holmes? | Arthur Conan Doyle | Agatha Christie | Edgar Allan Poe | Ian Fleming
In Greek myth, who flew too close to the sun? | Icarus | Achilles | Orpheus | Perseus
Who is the Greek god of the sea? | Poseidon | Zeus | Hades | Apollo
Who is the Roman god of war? | Mars | Jupiter | Neptune | Vulcan
In what year did the Titanic sink? | 1912 | 1905 | 1918 | 1923
In what year did the Berlin Wall fall? | 1989 | 1985 | 1991 | 1979
In what year did World War II end? | 1945 | 1944 | 1939 | 1950
Who was the first president of the United States? | George Washington | Thomas Jefferson | John Adams | Benjamin Franklin
Which of these was never a U.S. president? | Benjamin Franklin | John Adams | Andrew Jackson | James Monroe
Cleopatra was the last active ruler of which kingdom? | Egypt | Persia | Greece | Babylon
Which ancient wonder is still standing? | Great Pyramid of Giza | Colossus of Rhodes | Hanging Gardens | Lighthouse of Alexandria
Which empire built Machu Picchu? | Inca | Aztec | Maya | Olmec
Where were the first modern Olympic Games held, in 1896? | Athens | Paris | London | Rome
Who discovered penicillin? | Alexander Fleming | Louis Pasteur | Marie Curie | Joseph Lister
Who was the first woman to win a Nobel Prize? | Marie Curie | Mother Teresa | Rosalind Franklin | Jane Addams
How long did the Hundred Years' War last? | 116 years | 100 years | 99 years | 84 years
How many players does a soccer team have on the field? | 11 | 10 | 9 | 12
How many players does a basketball team have on the court? | 5 | 6 | 7 | 4
In which sport would you find a "love" score? | Tennis | Golf | Cricket | Rugby
How many squares are on a chessboard? | 64 | 81 | 100 | 49
Which chess piece can only move diagonally? | Bishop | Rook | Knight | King
How many cards are in a standard deck, without jokers? | 52 | 50 | 54 | 48
What is one under par called in golf? | Birdie | Eagle | Bogey | Albatross
How many rings are on the Olympic flag? | 5 | 4 | 6 | 7
How many holes are on a full round of golf? | 18 | 16 | 20 | 12
How long is a marathon? | 42.2 km | 40 km | 45 km | 50 km
How many keys does a standard piano have? | 88 | 76 | 96 | 64
How many strings does a violin have? | 4 | 6 | 5 | 3
Which composer went deaf and kept composing? | Beethoven | Mozart | Bach | Chopin
Which instrument family does the saxophone belong to? | Woodwind | Brass | Percussion | Strings
What does "www" stand for? | World Wide Web | World Web Wide | Wide World Web | Web World Wide
How many bits are in a byte? | 8 | 4 | 16 | 10
Which company made the first iPhone? | Apple | Nokia | Samsung | BlackBerry
What was the first toy advertised on television? | Mr. Potato Head | Barbie | Slinky | Yo-yo
Which letter appears in no U.S. state name? | Q | X | Z | J
Which is the most common letter in English? | E | A | T | S
Which language has the most native speakers? | Mandarin Chinese | English | Spanish | Hindi
What is the official language of Brazil? | Portuguese | Spanish | Brazilian | French
What does the Latin phrase "carpe diem" mean? | Seize the day | Time flies | Know yourself | Never give up
How many years are in a millennium? | 1,000 | 100 | 10,000 | 500
How many seconds are in an hour? | 3,600 | 6,000 | 1,440 | 2,400
Which month gets an extra day in a leap year? | February | April | June | September
What color do you get by mixing blue and yellow paint? | Green | Purple | Orange | Brown
What color is an airplane's "black box"? | Orange | Black | Red | Yellow
What is the fear of spiders called? | Arachnophobia | Claustrophobia | Acrophobia | Agoraphobia
What is the fear of tight spaces called? | Claustrophobia | Agoraphobia | Acrophobia | Arachnophobia
`;

export const QUESTIONS: readonly Question[] = LINES.trim().split('\n').map(line => {
  const [text, ...answers] = line.split(' | ');
  return { text, answers };
});
