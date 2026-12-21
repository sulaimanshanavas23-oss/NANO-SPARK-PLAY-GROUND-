export type LabIcon =
  | "cpu"
  | "wifi"
  | "network"
  | "circuit"
  | "rover"
  | "truck"
  | "bot"
  | "cable"
  | "chip"
  | "boxes"
  | "wheels"
  | "duck"
  | "code"
  | "brain"
  | "tree"
  | "shield"
  | "monitor"
  | "database";

export type LabType = "native" | "embed";

export type LabCategory = "hardware" | "software";

export type LabDefinition = {
  id: string;
  order: number;
  name: string;
  icon: LabIcon;
  color: string;
  category: LabCategory;
  description: string;
  type: LabType;
  url?: string;
  has3D: boolean;
  tagline?: string;
  longDescription?: string;
  skills?: string[];
};

export const labsData: LabDefinition[] = [
  {
    id: "electronics-101",
    order: 1,
    name: "Electronics 101 Lab",
    icon: "circuit",
    color: "#FFC107",
    category: "hardware",
    description:
      "From breadboards to voltage dividers — build a fearless foundation in real electronics.",
    type: "native",
    url: "https://electronics-101-six.vercel.app/",
    has3D: true,
    tagline: "Components, circuits & concepts",
    longDescription:
      "Learn components, symbols and circuit theory through hands-on breadboard experiments. Measure, test and debug real circuits before moving on to microcontrollers.",
    skills: ["Ohm's law", "Breadboarding", "Components", "Measurements"],
  },
  {
    id: "how-its-wired",
    order: 2,
    name: "How It's Wired Lab",
    icon: "cable",
    color: "#FF8A3D",
    category: "hardware",
    description:
      "Follow the wires, trace every connection and discover how real circuits are put together.",
    type: "embed",
    url: "https://how-its-wired.vercel.app/",
    has3D: true,
    tagline: "Trace real-world wiring",
    longDescription:
      "Explore wiring diagrams and connections in an interactive lab that shows how components talk to each other.",
    skills: ["Wiring", "Connections", "Circuit tracing", "Safety"],
  },
  {
    id: "nano-lab",
    order: 3,
    name: "NANO Lab",
    icon: "bot",
    color: "#FFB900",
    category: "hardware",
    description:
      "Explore the NANO Lab robotics workspace — assemble, wire and program a real robot step by step.",
    type: "embed",
    url: "https://robotics-lab-app.vercel.app/",
    has3D: false,
    tagline: "Build and program a NANO robot",
    longDescription:
      "Open the NANO Lab robotics app right inside the playground. Assemble the robot, connect its electronics and write the code that brings it to life, all in one interactive workspace.",
    skills: ["Robotics", "Assembly", "Wiring", "Programming"],
  },
  {
    id: "robotics-lab",
    order: 5,
    name: "Robotics Lab",
    icon: "bot",
    color: "#4DD0E1",
    category: "hardware",
    description:
      "Combine a Raspberry Pi, camera and sensors to build vision-powered intelligent robots.",
    type: "embed",
    url: "https://robotics-lab-ten.vercel.app",
    has3D: true,
    tagline: "Raspberry Pi, AI & vision projects",
    longDescription:
      "Explore computer vision and AI on real hardware. Stream camera frames, run detection models and turn sensor input into intelligent robotic behaviour.",
    skills: ["Raspberry Pi", "Computer vision", "AI models", "Sensor fusion"],
  },
  {
    id: "arduino-lab",
    order: 4,
    name: "Arduino Lab",
    icon: "cpu",
    color: "#FFB300",
    category: "hardware",
    description:
      "Program the Arduino UNO, wire real components and watch your code light up the physical world.",
    type: "native",
    url: "https://learn-arduino-red.vercel.app/",
    has3D: true,
    tagline: "Learn, code & simulate",
    longDescription:
      "Start with the Arduino UNO, master GPIO pins, blink your first LED and progress to sensors, motors and complete embedded systems. Every lesson pairs code with a real circuit.",
    skills: ["C++ basics", "GPIO & PWM", "Sensors", "Serial monitor"],
  },
  {
    id: "esp32-lab",
    order: 6,
    name: "ESP32 Lab",
    icon: "wifi",
    color: "#FFD54F",
    category: "hardware",
    description:
      "Connect devices to the internet with Wi-Fi, Bluetooth and a full IoT toolchain on the ESP32.",
    type: "native",
    url: "https://learn-esp32.vercel.app/",
    has3D: true,
    tagline: "IoT, Wi-Fi & Bluetooth",
    longDescription:
      "Build connected products with the ESP32. Publish sensor data, control devices remotely, work with MQTT and explore dual-core wireless development for real IoT products.",
    skills: ["Wi-Fi & BLE", "MQTT", "Cloud APIs", "Deep sleep"],
  },
  {
    id: "roverkit-lab",
    order: 7,
    name: "RoverKit Lab",
    icon: "rover",
    color: "#FFC107",
    category: "hardware",
    description:
      "Assemble a yellow-and-black smart rover, then teach it to sense, steer and avoid obstacles.",
    type: "native",
    url: "https://roverkit.vercel.app/",
    has3D: true,
    tagline: "Build & simulate a smart rover",
    longDescription:
      "A complete robotics build: chassis, motor driver, ultrasonic sensing and control logic. Assemble the rover in 3D, then program autonomous behaviour.",
    skills: [
      "Motor control",
      "Ultrasonic sensing",
      "Autonomy",
      "Chassis design",
    ],
  },
  {
    id: "wokwi-lab",
    order: 8,
    name: "Wokwi Lab",
    icon: "chip",
    color: "#9C6ADE",
    category: "hardware",
    description:
      "Simulate Arduino, ESP32 and electronic circuits online before you build them for real.",
    type: "embed",
    url: "https://wokwi.com/",
    has3D: true,
    tagline: "Online circuit simulation",
    longDescription:
      "Wokwi runs real microcontroller code with virtual components, LEDs, sensors and displays in the browser.",
    skills: ["Simulation", "Arduino", "ESP32", "Virtual circuits"],
  },
  {
    id: "3d-explore",
    order: 9,
    name: "3D Explore Lab",
    icon: "boxes",
    color: "#FFB900",
    category: "hardware",
    description:
      "Rotate, explode and inspect a six-wheel exploration vehicle down to its mechanical systems.",
    type: "native",
    url: "https://fable-rover.vercel.app/",
    has3D: true,
    tagline: "Interactive models & system design",
    longDescription:
      "An interactive engineering model. Inspect suspension, drivetrain and sensor placement in 3D, then connect the mechanics to the control system that drives them.",
    skills: [
      "Mechanical systems",
      "6-wheel drive",
      "3D inspection",
      "System design",
    ],
  },
  {
    id: "spark-to-wheels",
    order: 10,
    name: "Spark to Wheels Lab",
    icon: "wheels",
    color: "#FF7043",
    category: "hardware",
    description:
      "Turn a spark of an idea into a moving robot by connecting motors, wheels and control code.",
    type: "embed",
    url: "https://spark-to-wheels.vercel.app",
    has3D: true,
    tagline: "From idea to moving robot",
    longDescription:
      "Explore the journey from a first circuit spark to a wheeled robot that responds to code and sensors.",
    skills: ["Motors", "Wheels", "Control code", "Prototyping"],
  },
  {
    id: "algorithm-lab",
    order: 11,
    name: "Algorithm Lab",
    icon: "code",
    color: "#4CAF50",
    category: "software",
    description:
      "Learn how algorithms think by watching step-by-step byte-sized sorting and searching demos.",
    type: "embed",
    url: "https://byte-sized-algorithms.vercel.app/",
    has3D: true,
    tagline: "Byte-sized algorithm demos",
    longDescription:
      "Visualise algorithms one step at a time and build intuition for how computer science solves problems.",
    skills: ["Algorithms", "Sorting", "Searching", "Logic"],
  },
  {
    id: "system-design-lab",
    order: 12,
    name: "System Design Lab",
    icon: "network",
    color: "#5C6BC0",
    category: "software",
    description:
      "See how big software systems are designed to scale using servers, queues and caches.",
    type: "embed",
    url: "https://designed-to-scale.vercel.app/",
    has3D: true,
    tagline: "Designed to scale",
    longDescription:
      "Explore the building blocks of scalable systems and how components work together under load.",
    skills: ["System design", "Scaling", "Architecture", "Trade-offs"],
  },
  {
    id: "protocol-explorer",
    order: 13,
    name: "Protocol Explorer Lab",
    icon: "network",
    color: "#FFB900",
    category: "software",
    description:
      "See how data actually travels. Trace packets across networks and understand the protocols behind the internet.",
    type: "native",
    url: "https://protocol-explorer-alpha.vercel.app/",
    has3D: true,
    tagline: "Explore internet & network protocols",
    longDescription:
      "Visualise TCP, UDP, HTTP, DNS, MQTT and more. Follow packets between nodes, understand handshakes and build a mental model of how connected systems communicate.",
    skills: ["TCP / IP", "HTTP & DNS", "Packet flow", "Network models"],
  },
  {
    id: "test-3d-lab",
    order: 14,
    name: "Test 3D Lab",
    icon: "boxes",
    color: "#0EA5E9",
    category: "hardware",
    description:
      "Explore interactive 3D engines and machines in TestIt3D — rotate, slow down and step through real mechanisms.",
    type: "embed",
    url: "https://testit3d.com/",
    has3D: true,
    tagline: "Interactive 3D engines & machines",
    longDescription:
      "Open TestIt3D right inside the playground. Interactive 3D models show how engines and everyday machines work from the inside, with controls to rotate, slow down and step through each mechanism.",
    skills: ["3D inspection", "Mechanisms", "Engines", "Interactive models"],
  },
  {
    id: "engx3d-lab",
    order: 15,
    name: "Engine-X Lab",
    icon: "boxes",
    color: "#14B8A6",
    category: "hardware",
    description:
      "Explore Engine-X, a free interactive 3D atlas of real machines — rotate, explode, section and run them in true motion.",
    type: "embed",
    url: "https://engx3d.com/",
    has3D: true,
    tagline: "Interactive 3D machine atlas",
    longDescription:
      "Open Engine-X right inside the playground. Rotate machines, explode them into parts, cut them in section, switch on X-ray mode and watch real kinematic motion for turbochargers, gearboxes, engines, pumps and valves — no install needed.",
    skills: [
      "3D inspection",
      "Machine anatomy",
      "Kinematics",
      "Engineering systems",
    ],
  },
  {
    id: "chip-depth-explorer",
    order: 16,
    name: "Chip Depth Explorer",
    icon: "chip",
    color: "#4D7A8B",
    category: "hardware",
    description:
      "Explore the inner workings of a microprocessor from package to FinFET gate — rotate, section and inspect transistor scales in 3D.",
    type: "embed",
    url: "https://eshaanjain26.github.io/interactive-3d-lab/chip-depth-explorer/",
    has3D: true,
    tagline: "Microprocessor scales",
    longDescription:
      "Open Chip Depth Explorer right inside the playground. Inspect microprocessor architecture at multiple scales — from the package level down to individual transistors and fins. Rotate, section, and observe electron flow across six scale levels: package, dielectric insulation, silicon substrate, transistors (fins, gates, source/drain), metal routing layers, and PCB. Interactive controls let you zoom, toggle layers, and switch between automatic clock-driven mode and manual inspection.",
    skills: [
      "3D inspection",
      "Microprocessor architecture",
      "Transistor scales",
      "FinFET technology",
    ],
  },
  {
    id: "bobot-build-lab",
    order: 17,
    name: "ROBOT BUILD LAB",
    icon: "bot",
    color: "#A855F7",
    category: "hardware",
    description:
      "Build and program your own robot from the ground up — assemble mechanics, wire electronics, and write code that brings it to life.",
    type: "embed",
    url: "https://robot-build-lab.space.fast/",
    has3D: true,
    tagline: "Build your own robot",
    longDescription:
      "From chassis design to motor control and autonomous behaviour, this lab walks you through building a complete robot. Learn mechanics, electronics and programming in one hands-on experience.",
    skills: ["Robotics", "Mechanics", "Electronics", "Programming"],
  },
  {
    id: "mlcrunch-lab",
    order: 18,
    name: "MLCrunch Lab",
    icon: "brain",
    color: "#7C3AED",
    category: "software",
    description:
      "Master every AI and ML concept in five minutes or less — byte-sized animated lessons from classical ML to LLMs.",
    type: "embed",
    url: "https://mlcrunch.app",
    has3D: false,
    tagline: "AI/ML concepts in 5 mins",
    longDescription:
      "Byte-sized, animated lessons that take you from machine learning basics to deep learning, LLMs, RAG, RLHF and ML system design — with interview angles and real numbers throughout.",
    skills: ["Machine Learning", "Deep Learning", "LLMs", "ML system design"],
  },
  {
    id: "christmas-electronics-lab",
    order: 19,
    name: "Christmas Electronics Lab",
    icon: "tree",
    color: "#DC2626",
    category: "hardware",
    description:
      "Build festive electronics projects — a secret knock gift box, musical lights, a sleigh-watching reindeer and a mini piano.",
    type: "embed",
    url: "https://christmas-electronics.vercel.app/",
    has3D: true,
    tagline: "Festive projects to build & light up",
    longDescription:
      "A festive electronics workshop with step-by-step builds. Wire sensors, lights and sound to make a secret knock gift box, musical lights, a sleigh-watching reindeer and a mini piano.",
    skills: ["Circuits", "Sensors", "Sound & light", "Festive builds"],
  },
  {
    id: "well-kept-secrets-lab",
    order: 20,
    name: "Well-Kept Secrets Lab",
    icon: "shield",
    color: "#0F766E",
    category: "software",
    description:
      "A visual explainer of how the world's systems are kept secure — from the first secret codes to HTTPS, Bitcoin, power grids, AI and quantum computers.",
    type: "embed",
    url: "https://well-kept-secrets.vercel.app/",
    has3D: false,
    tagline: "How security systems hold — and break",
    longDescription:
      "Step through animated diagrams that show how secrets are protected across the world's systems: the first secret codes, HTTPS, Bitcoin, power grids, AI and quantum computers — and what could break them.",
    skills: ["Cryptography", "Cybersecurity", "HTTPS", "Blockchain"],
  },
  {
    id: "os-visualized-lab",
    order: 21,
    name: "OS Visualized Lab",
    icon: "monitor",
    color: "#2563EB",
    category: "software",
    description:
      "See operating system concepts come alive — processes, scheduling, memory, files and concurrency through interactive visualizations.",
    type: "embed",
    url: "https://os-visualized.vercel.app/",
    has3D: false,
    tagline: "Operating system concepts, visualized",
    longDescription:
      "Explore how an operating system manages processes, schedules CPU time, allocates memory and stores files, with interactive diagrams and animations that make each concept concrete.",
    skills: ["Operating systems", "Scheduling", "Memory", "Concurrency"],
  },
  {
    id: "well-structured-queries-lab",
    order: 22,
    name: "Well-Structured Queries Lab",
    icon: "database",
    color: "#0891B2",
    category: "software",
    description:
      "Learn SQL by watching it run — an interactive course covering queries, joins, windows and real data problems step by step.",
    type: "embed",
    url: "https://well-structured-queries.vercel.app/",
    has3D: false,
    tagline: "Learn SQL by watching it run",
    longDescription:
      "An interactive SQL course that shows each query executing step by step. Build confidence with SELECT, joins, aggregations, window functions and harder retention and streak problems.",
    skills: ["SQL", "Joins", "Window functions", "Data analysis"],
  },
];
export const getLabDefinition = (id: string) =>
  labsData.find((lab) => lab.id === id);
