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
  | "blocks"
  | "chess";

export type LabType = "native" | "embed";

export type LabDefinition = {
  id: string;
  order: number;
  name: string;
  icon: LabIcon;
  color: string;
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
    description:
      "Follow the wires, trace every connection and discover how real circuits are put together.",
    type: "embed",
    url: "https://how-its-wired.vercel.app/",
    has3D: false,
    tagline: "Trace real-world wiring",
    longDescription:
      "Explore wiring diagrams and connections in an interactive lab that shows how components talk to each other.",
    skills: ["Wiring", "Connections", "Circuit tracing", "Safety"],
  },
  {
    id: "robotics-lab",
    order: 3,
    name: "Robotics Lab",
    icon: "bot",
    color: "#4DD0E1",
    description:
      "Combine a Raspberry Pi, camera and sensors to build vision-powered intelligent robots.",
    type: "embed",
    url: "https://robotics-lab-ten.vercel.app",
    has3D: false,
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
    order: 5,
    name: "ESP32 Lab",
    icon: "wifi",
    color: "#FFD54F",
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
    order: 6,
    name: "RoverKit Lab",
    icon: "rover",
    color: "#FFC107",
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
    order: 7,
    name: "Wokwi Lab",
    icon: "chip",
    color: "#9C6ADE",
    description:
      "Simulate Arduino, ESP32 and electronic circuits online before you build them for real.",
    type: "embed",
    url: "https://wokwi.com/",
    has3D: false,
    tagline: "Online circuit simulation",
    longDescription:
      "Wokwi runs real microcontroller code with virtual components, LEDs, sensors and displays in the browser.",
    skills: ["Simulation", "Arduino", "ESP32", "Virtual circuits"],
  },
  {
    id: "3d-explore",
    order: 8,
    name: "3D Explore Lab",
    icon: "boxes",
    color: "#FFB900",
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
    order: 9,
    name: "Spark to Wheels Lab",
    icon: "wheels",
    color: "#FF7043",
    description:
      "Turn a spark of an idea into a moving robot by connecting motors, wheels and control code.",
    type: "embed",
    url: "https://spark-to-wheels.vercel.app",
    has3D: false,
    tagline: "From idea to moving robot",
    longDescription:
      "Explore the journey from a first circuit spark to a wheeled robot that responds to code and sensors.",
    skills: ["Motors", "Wheels", "Control code", "Prototyping"],
  },
  {
    id: "microduck-simulator",
    order: 10,
    name: "MicroDuck Simulator Lab",
    icon: "duck",
    color: "#FFD54F",
    description:
      "Meet MicroDuck, a tiny open-source robot duck you can simulate and program in your browser.",
    type: "embed",
    url: "https://huggingface.co/spaces/pollen-robotics/microduck-simulator",
    has3D: false,
    tagline: "Simulate a tiny robot duck",
    longDescription:
      "Pollen Robotics' MicroDuck simulator lets you explore a small walking robot and its playful behaviours.",
    skills: ["Robotics", "Simulation", "Gait", "Programming"],
  },
  {
    id: "algorithm-lab",
    order: 11,
    name: "Algorithm Lab",
    icon: "code",
    color: "#4CAF50",
    description:
      "Learn how algorithms think by watching step-by-step byte-sized sorting and searching demos.",
    type: "embed",
    url: "https://byte-sized-algorithms.vercel.app/",
    has3D: false,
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
    description:
      "See how big software systems are designed to scale using servers, queues and caches.",
    type: "embed",
    url: "https://designed-to-scale.vercel.app/",
    has3D: false,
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
    id: "block-coding",
    order: 14,
    name: "Block Coding Lab",
    icon: "blocks",
    color: "#FFB300",
    description:
      "Snap blocks together to move a robot, use loops and logic, and light up LEDs — no typing required.",
    type: "native",
    url: "/labs/block-coding",
    has3D: false,
    tagline: "Drag, drop & make it move",
    longDescription:
      "A kid-friendly visual coding lab built with Blockly. Build programs from motion, loop, logic, light and wait blocks, then run them on a robot grid.",
    skills: ["Block coding", "Loops", "Logic", "Sequencing"],
  },
  {
    id: "chess",
    order: 15,
    name: "Chess Game Lab for Kids",
    icon: "chess",
    color: "#8D6E63",
    description:
      "Learn chess piece by piece with a friendly board, hints and a beginner computer opponent.",
    type: "native",
    url: "/labs/chess",
    has3D: false,
    tagline: "Play, learn & think ahead",
    longDescription:
      "A colourful, touch-friendly chess board for young players with legal move highlights, piece tips, hints, captured pieces and move history.",
    skills: ["Chess basics", "Piece movement", "Strategy", "Concentration"],
  },
];

export const getLabDefinition = (id: string) =>
  labsData.find((lab) => lab.id === id);
