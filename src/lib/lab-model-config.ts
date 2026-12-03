export type LabHotspotConfig = {
  id: string;
  label: string;
  detail: string;
  position: [number, number, number];
};

export type LabModelConfig = {
  id: string;
  modelPath: string;
  placeholder: boolean;
  accent: string;
  rotation: [number, number, number];
  idleRotation: number;
  hoverRotation: number;
  hoverScale: number;
  previewCamera: { position: [number, number, number]; fov: number };
  viewerCamera: { position: [number, number, number]; fov: number };
  hotspots: LabHotspotConfig[];
};

const cameraPreview: LabModelConfig["previewCamera"] = {
  position: [3.3, 2.35, 3.8],
  fov: 33,
};

const cameraViewer: LabModelConfig["viewerCamera"] = {
  position: [2.85, 2.05, 3.45],
  fov: 36,
};

export const labModelConfigs: Record<string, LabModelConfig> = {
  "arduino-lab": {
    id: "arduino-lab",
    modelPath: "/models/arduino/arduino-uno.glb",
    placeholder: true,
    accent: "#FFC107",
    rotation: [0.06, 0.22, 0],
    idleRotation: 0.16,
    hoverRotation: 0.55,
    hoverScale: 1.25,
    previewCamera: cameraPreview,
    viewerCamera: cameraViewer,
    hotspots: [
      {
        id: "atmega",
        label: "ATmega328P",
        detail:
          "The 8-bit AVR microcontroller at the heart of the UNO — 32 KB flash, 2 KB SRAM and 23 programmable I/O lines.",
        position: [0.64, 0.3, 0.05],
      },
      {
        id: "usb",
        label: "USB-B connector",
        detail:
          "USB Type-B port used for programming and serial communication with the board.",
        position: [0.78, 0.28, -0.2],
      },
      {
        id: "headers",
        label: "Digital & analog headers",
        detail:
          "14 digital pins (6 with PWM) and 6 analog inputs break out the microcontroller to sensors and actuators.",
        position: [0.12, 0.32, -0.4],
      },
      {
        id: "power",
        label: "Power jack",
        detail:
          "Barrel jack for 7–12 V external power, with onboard regulation to 5 V and 3.3 V rails.",
        position: [0.28, 0.32, 0.28],
      },
    ],
  },
  "esp32-lab": {
    id: "esp32-lab",
    modelPath: "/models/esp32/esp32-devkit.glb",
    placeholder: true,
    accent: "#FFD54F",
    rotation: [0.04, -0.2, 0],
    idleRotation: 0.14,
    hoverRotation: 0.5,
    hoverScale: 1.25,
    previewCamera: cameraPreview,
    viewerCamera: cameraViewer,
    hotspots: [
      {
        id: "module",
        label: "ESP32 module",
        detail:
          "Dual-core 240 MHz Xtensa module with integrated 2.4 GHz Wi-Fi and Bluetooth radio behind a metal shield.",
        position: [-0.12, 0.3, 0.02],
      },
      {
        id: "headers",
        label: "GPIO headers",
        detail:
          "Two rows of breakout pins expose ADC, DAC, touch, SPI, I2C, UART and PWM peripherals.",
        position: [0.64, 0.3, 0],
      },
      {
        id: "usb",
        label: "USB bridge",
        detail:
          "USB-to-serial bridge for flashing firmware and reading the serial monitor.",
        position: [0, 0.12, 0.35],
      },
      {
        id: "buttons",
        label: "BOOT & EN buttons",
        detail:
          "EN resets the chip; BOOT selects the download mode for flashing new firmware.",
        position: [-0.45, 0.28, 0.22],
      },
    ],
  },
  "protocol-explorer": {
    id: "protocol-explorer",
    modelPath: "/models/protocol/network-globe.glb",
    placeholder: true,
    accent: "#FFB900",
    rotation: [0.02, 0.1, 0],
    idleRotation: 0.12,
    hoverRotation: 0.42,
    hoverScale: 1.25,
    previewCamera: cameraPreview,
    viewerCamera: cameraViewer,
    hotspots: [
      {
        id: "globe",
        label: "Global network",
        detail:
          "Nodes distributed around a stylised Earth represent clients, servers and routers exchanging packets.",
        position: [0, 0.62, 0.18],
      },
      {
        id: "router",
        label: "Edge router",
        detail:
          "Routes packets between networks and chooses the best next hop across the topology.",
        position: [-0.62, 0.22, 0.1],
      },
      {
        id: "server",
        label: "Server stack",
        detail:
          "Rack of servers responding to requests, completing TCP handshakes and returning HTTP responses.",
        position: [-0.22, 0.42, -0.32],
      },
      {
        id: "packets",
        label: "Data packets",
        detail:
          "Animated packets travel along the golden links to visualise request/response flows.",
        position: [0.55, 0.5, 0.1],
      },
    ],
  },
  "electronics-101": {
    id: "electronics-101",
    modelPath: "/models/electronics/breadboard.glb",
    placeholder: true,
    accent: "#FFC107",
    rotation: [0.05, -0.15, 0],
    idleRotation: 0.15,
    hoverRotation: 0.48,
    hoverScale: 1.25,
    previewCamera: cameraPreview,
    viewerCamera: cameraViewer,
    hotspots: [
      {
        id: "breadboard",
        label: "Breadboard",
        detail:
          "Solderless prototyping board with power rails and connected terminal rows for building circuits.",
        position: [0, 0.3, 0],
      },
      {
        id: "leds",
        label: "LEDs",
        detail:
          "Light-emitting diodes with current-limiting resistors, demonstrating polarity and voltage drop.",
        position: [-0.62, 0.36, 0.2],
      },
      {
        id: "resistors",
        label: "Resistors",
        detail:
          "Fixed resistors set current and form voltage dividers — the foundation of Ohm's law experiments.",
        position: [-0.4, 0.32, -0.15],
      },
      {
        id: "pot",
        label: "Potentiometer",
        detail:
          "A variable resistor used as an adjustable voltage divider for dimming LEDs and reading analog input.",
        position: [0.5, 0.36, -0.12],
      },
    ],
  },
  "roverkit-lab": {
    id: "roverkit-lab",
    modelPath: "/models/rover/smart-rover.glb",
    placeholder: true,
    accent: "#FFD54F",
    rotation: [0.05, 0.35, 0],
    idleRotation: 0.18,
    hoverRotation: 0.6,
    hoverScale: 1.25,
    previewCamera: cameraPreview,
    viewerCamera: cameraViewer,
    hotspots: [
      {
        id: "ultrasonic",
        label: "Ultrasonic sensor",
        detail:
          "Measures distance by timing sound pulses — the rover uses it to detect and avoid obstacles.",
        position: [0.55, 0.5, 0],
      },
      {
        id: "controller",
        label: "Controller board",
        detail:
          "Runs the control logic, reads sensors and drives the motors through the motor driver.",
        position: [-0.04, 0.68, 0],
      },
      {
        id: "driver",
        label: "Motor driver",
        detail:
          "H-bridge motor driver that supplies the current needed to spin the four geared wheels.",
        position: [0.42, 0.5, 0],
      },
      {
        id: "wheels",
        label: "Drive wheels",
        detail:
          "Four yellow wheels with black tyres and geared motors for differential steering.",
        position: [0.4, 0.32, 0.4],
      },
    ],
  },
  "3d-explore": {
    id: "3d-explore",
    modelPath: "/models/vehicle/six-wheel-rover.glb",
    placeholder: true,
    accent: "#FFB900",
    rotation: [0.04, 0.4, 0],
    idleRotation: 0.16,
    hoverRotation: 0.52,
    hoverScale: 1.25,
    previewCamera: cameraPreview,
    viewerCamera: cameraViewer,
    hotspots: [
      {
        id: "camera",
        label: "Camera mast",
        detail:
          "Elevated camera module for navigation, mapping and remote inspection of the environment.",
        position: [-0.2, 0.98, 0],
      },
      {
        id: "drivetrain",
        label: "Six-wheel drivetrain",
        detail:
          "Six independently mounted wheels improve traction and stability over uneven terrain.",
        position: [0.45, 0.33, 0.45],
      },
      {
        id: "suspension",
        label: "Suspension",
        detail:
          "Mechanical suspension keeps all wheels in contact with the ground while absorbing shocks.",
        position: [-0.45, 0.33, -0.42],
      },
      {
        id: "chassis",
        label: "Chassis & electronics",
        detail:
          "Rigid chassis houses the battery, controllers and motor assemblies for the exploration platform.",
        position: [0, 0.62, 0],
      },
    ],
  },
  "robotics-lab": {
    id: "robotics-lab",
    modelPath: "/models/robotics/raspberry-pi-robot.glb",
    placeholder: true,
    accent: "#FFC107",
    rotation: [0.05, -0.25, 0],
    idleRotation: 0.15,
    hoverRotation: 0.5,
    hoverScale: 1.25,
    previewCamera: cameraPreview,
    viewerCamera: cameraViewer,
    hotspots: [
      {
        id: "pi",
        label: "Raspberry Pi",
        detail:
          "Single-board computer running the vision and control software on Linux.",
        position: [0, 0.22, 0],
      },
      {
        id: "camera",
        label: "Camera module",
        detail:
          "CSI camera stream feeds frames to computer-vision models for detection and tracking.",
        position: [0.2, 0.76, 0.18],
      },
      {
        id: "gpio",
        label: "GPIO & sensors",
        detail:
          "GPIO pins connect sensors and drivers, turning software decisions into physical actions.",
        position: [0.15, 0.26, 0.36],
      },
      {
        id: "vision",
        label: "Vision field",
        detail:
          "The scanning cone visualises the camera's field of view during AI inspection tasks.",
        position: [0.9, 0.62, 0.18],
      },
    ],
  },
  "how-its-wired": {
    id: "how-its-wired",
    modelPath: "/models/wiring/wiring-board.glb",
    placeholder: true,
    accent: "#FF8A3D",
    rotation: [0.05, -0.18, 0],
    idleRotation: 0.15,
    hoverRotation: 0.5,
    hoverScale: 1.25,
    previewCamera: cameraPreview,
    viewerCamera: cameraViewer,
    hotspots: [
      {
        id: "board",
        label: "Wiring board",
        detail:
          "A labelled base plate organises every connection so circuits can be traced without losing track.",
        position: [0, 0.18, 0],
      },
      {
        id: "cables",
        label: "Colour-coded cables",
        detail:
          "Each wire colour carries a signal or power rail, making the whole circuit easy to follow.",
        position: [-0.3, 0.28, 0],
      },
      {
        id: "connector",
        label: "Terminal connector",
        detail:
          "Screw terminals join wires securely so current can flow between modules.",
        position: [-0.55, 0.24, 0.3],
      },
      {
        id: "indicator",
        label: "Status LEDs",
        detail:
          "Indicator LEDs confirm power and signal activity at a glance.",
        position: [0.5, 0.28, 0.22],
      },
    ],
  },
  "wokwi-lab": {
    id: "wokwi-lab",
    modelPath: "/models/wokwi/simulator.glb",
    placeholder: true,
    accent: "#9C6ADE",
    rotation: [0.04, 0.2, 0],
    idleRotation: 0.14,
    hoverRotation: 0.48,
    hoverScale: 1.25,
    previewCamera: cameraPreview,
    viewerCamera: cameraViewer,
    hotspots: [
      {
        id: "screen",
        label: "Simulation canvas",
        detail:
          "The virtual breadboard renders components and live wiring exactly as they would behave in hardware.",
        position: [0, 0.62, 0.08],
      },
      {
        id: "code",
        label: "Code editor",
        detail:
          "Write Arduino or ESP32 firmware and run it instantly against the simulated circuit.",
        position: [-0.32, 0.62, 0.08],
      },
      {
        id: "components",
        label: "Virtual components",
        detail:
          "LEDs, sensors, displays and motors can be dropped in and wired without any hardware.",
        position: [0.32, 0.62, 0.08],
      },
      {
        id: "console",
        label: "Serial console",
        detail:
          "The serial monitor prints sensor values and debug messages while the simulation runs.",
        position: [0.5, 0.3, 0.08],
      },
    ],
  },
  "spark-to-wheels": {
    id: "spark-to-wheels",
    modelPath: "/models/wheels/motor-kart.glb",
    placeholder: true,
    accent: "#FF7043",
    rotation: [0.05, 0.3, 0],
    idleRotation: 0.17,
    hoverRotation: 0.56,
    hoverScale: 1.25,
    previewCamera: cameraPreview,
    viewerCamera: cameraViewer,
    hotspots: [
      {
        id: "chassis",
        label: "Kart chassis",
        detail:
          "A compact frame carries the battery, controller and motors for the first moving build.",
        position: [0, 0.4, 0],
      },
      {
        id: "motor",
        label: "Drive motor",
        detail:
          "The geared motor converts electrical energy into wheel torque.",
        position: [-0.16, 0.5, 0],
      },
      {
        id: "wheels",
        label: "Wheels",
        detail:
          "Rubber tyres and yellow hubs transfer motor torque to the ground.",
        position: [0.36, 0.24, 0.38],
      },
      {
        id: "sensor",
        label: "Obstacle sensor",
        detail:
          "The sensor lets the kart react to objects before it hits them.",
        position: [0.55, 0.4, 0],
      },
    ],
  },
  "microduck-simulator": {
    id: "microduck-simulator",
    modelPath: "/models/duck/microduck.glb",
    placeholder: true,
    accent: "#FFD54F",
    rotation: [0.04, 0.35, 0],
    idleRotation: 0.16,
    hoverRotation: 0.52,
    hoverScale: 1.25,
    previewCamera: cameraPreview,
    viewerCamera: cameraViewer,
    hotspots: [
      {
        id: "body",
        label: "Duck body",
        detail:
          "The rounded yellow body houses the tiny controller and battery.",
        position: [0, 0.42, 0],
      },
      {
        id: "head",
        label: "Head & eyes",
        detail:
          "The head carries the sensors and status LEDs used by the simulator.",
        position: [0.28, 0.78, 0],
      },
      {
        id: "beak",
        label: "Beak",
        detail:
          "The orange beak is the recognisable front of the MicroDuck.",
        position: [0.52, 0.76, 0],
      },
      {
        id: "feet",
        label: "Feet",
        detail:
          "Two small feet anchor the duck and complete its walking gait.",
        position: [0.02, 0.13, 0.18],
      },
    ],
  },
  "algorithm-lab": {
    id: "algorithm-lab",
    modelPath: "/models/algorithms/algorithm-graph.glb",
    placeholder: true,
    accent: "#4CAF50",
    rotation: [0.04, -0.12, 0],
    idleRotation: 0.13,
    hoverRotation: 0.45,
    hoverScale: 1.25,
    previewCamera: cameraPreview,
    viewerCamera: cameraViewer,
    hotspots: [
      {
        id: "start",
        label: "Start node",
        detail:
          "Every algorithm begins at a known input and moves through a predictable sequence.",
        position: [-0.68, 0.38, 0.12],
      },
      {
        id: "nodes",
        label: "Steps",
        detail:
          "Each node represents one decision or operation in the algorithm.",
        position: [-0.2, 0.62, -0.1],
      },
      {
        id: "links",
        label: "Connections",
        detail:
          "Golden links show how control flows from one step to the next.",
        position: [0.06, 0.54, 0.04],
      },
      {
        id: "result",
        label: "Result",
        detail:
          "The final node highlights the answer produced by the algorithm.",
        position: [0.66, 0.78, -0.12],
      },
    ],
  },
  "system-design-lab": {
    id: "system-design-lab",
    modelPath: "/models/systems/server-stack.glb",
    placeholder: true,
    accent: "#5C6BC0",
    rotation: [0.04, 0.18, 0],
    idleRotation: 0.13,
    hoverRotation: 0.45,
    hoverScale: 1.25,
    previewCamera: cameraPreview,
    viewerCamera: cameraViewer,
    hotspots: [
      {
        id: "servers",
        label: "Server stack",
        detail:
          "Three application servers share traffic so no single machine carries the whole load.",
        position: [0, 0.5, 0],
      },
      {
        id: "load-balancer",
        label: "Load balancer",
        detail:
          "The ring at the top distributes requests across healthy servers.",
        position: [0, 0.96, 0],
      },
      {
        id: "cache",
        label: "Cache",
        detail:
          "Fast memory stores hot data so repeated reads never reach the database.",
        position: [-0.46, 0.4, 0],
      },
      {
        id: "database",
        label: "Database",
        detail:
          "Persistent storage keeps the source of truth for the whole system.",
        position: [0.46, 0.4, 0],
      },
    ],
  },
};

export function getLabModelConfig(id: string): LabModelConfig {
  return labModelConfigs[id] ?? labModelConfigs["arduino-lab"];
}
