"use strict";

const worlds = [
  {
    id: "mars", name: "Mars", type: "ROCKY PLANET", color: "#f28c57", shade: "#8d423c", sky: "#291d2c",
    sites: [
      { x: 82, y: 144, title: "Dry channel", fact: "Mars has winding channels that look like riverbeds on Earth. Long ago, liquid water flowed across parts of Mars." },
      { x: 291, y: 104, title: "Layered rock", fact: "Rovers study layers of rock for minerals and shapes that formed in water. Each layer can tell a different part of Mars’s history." }
    ],
    activity: {
      title: "Rebuild the ancient landscape", prompt: "Which scene best explains both the winding channel and sediment layers?",
      figure: "landscape", options: ["An ancient river flowing into a lake", "A round crater from an impact", "A plain covered in fresh snow"], answer: 0,
      hint: "Think about what could carve a winding path and carry tiny grains into layers.",
      result: "Flowing water can cut channels and carry grains into a lake, where they settle into layers. Ancient Mars had rivers and lakes."
    },
    source: "https://science.nasa.gov/astrobiology/learning-resources/alp/explore-solar-system-signs-of-life/"
  },
  {
    id: "europa", name: "Europa", type: "MOON OF JUPITER", color: "#7edeea", shade: "#426997", sky: "#13263d",
    sites: [
      { x: 88, y: 97, title: "Fractured ridge", fact: "Dark lines cross Europa’s icy surface. Scientists study those cracks for clues about how the ice moves." },
      { x: 286, y: 150, title: "Smooth ice field", fact: "Spacecraft measurements provide strong evidence for a salty ocean beneath Europa’s ice. Radar echoes can help scientists map boundaries inside the ice." }
    ],
    activity: {
      title: "Read the radar echo", prompt: "Which simulated reading shows a second echo from a deeper boundary?",
      figure: "radar", options: ["A · One early echo", "B · An early echo and a later echo", "C · A flat line"], answer: 1,
      hint: "An echo from deeper inside the ice needs more time to travel back.",
      result: "The later echo could mark another layer below the surface. Scientists compare echoes with other measurements to work out what makes each layer."
    },
    source: "https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts/"
  },
  {
    id: "enceladus", name: "Enceladus", type: "MOON OF SATURN", color: "#d4dffa", shade: "#63598e", sky: "#211b3d",
    sites: [
      { x: 101, y: 83, title: "Icy plume", fact: "Jets spray water vapor and ice into space. The Cassini spacecraft flew through the plume and sampled its particles." },
      { x: 284, y: 148, title: "Tiger stripe fissure", fact: "Plumes escape through cracks near the moon’s south pole. Cassini found salts and organic molecules in plume material." }
    ],
    activity: {
      title: "Sort the plume sample", prompt: "Match each simulated reading to its sample type.",
      figure: "sort", options: ["Water ice", "Salts", "Organic molecules"],
      rounds: [
        { prompt: "Frozen H₂O crystals", answer: 0, hint: "H₂O is the formula for water." },
        { prompt: "Mineral grains like those left by salty water", answer: 1, hint: "Think of what remains when seawater dries." },
        { prompt: "Molecules with carbon bonded to hydrogen", answer: 2, hint: "Carbon bonded to hydrogen is common in organic molecules." }
      ],
      result: "The plume carries water ice, salts, and organic molecules. Organic molecules can form through chemistry alone, so finding them raises new questions about the ocean."
    },
    source: "https://science.nasa.gov/universe/search-for-life/the-hunt-for-life-on-mars-and-elsewhere-in-the-solar-system/"
  },
  {
    id: "trappist", name: "TRAPPIST-1 e", type: "DISTANT EXOPLANET", color: "#f0a8d7", shade: "#695198", sky: "#261a3d",
    sites: [
      { x: 87, y: 90, title: "Transit starlight", fact: "When a planet passes in front of its star, some of the starlight may pass through its atmosphere. By spreading that light into colors, astronomers can search for clues about gases." },
      { x: 293, y: 141, title: "Mysterious signal", fact: "In this fictional mission, a radio pulse appears during the scan. Real scientists check known sources, such as spacecraft or equipment, when they see an unusual signal.", simulated: true }
    ],
    activity: {
      title: "Check the telescope readings", prompt: "Compare two simulated readings with their references.",
      figure: "telescope",
      rounds: [
        { prompt: "Which sample spectrum matches the reference gas pattern?", options: ["A", "B", "C"], answer: 2, hint: "Match the positions of all three dark lines." },
        { prompt: "A radio pulse repeats in exactly the same rhythm as your ship’s beacon. What should you check first?", options: ["The ship’s transmitter", "The planet’s surface", "A distant galaxy"], answer: 0, hint: "Start with a known source that makes the same pattern." }
      ],
      result: "A matching light pattern can suggest a gas may be present. In this fictional radio scan, the ship’s own beacon provides a source to check first. Scientists compare several clues before drawing a conclusion."
    },
    source: "https://science.nasa.gov/mission/webb/science-overview/science-explainers/what-is-webb-revealing-about-the-trappist-1-system/"
  }
];

const practiceWorld = {
  id: "practice", name: "Practice orbit", color: "#ffc66e", shade: "#7f794d", sky: "#252332",
  sites: [{ x: 273, y: 100, title: "Practice beacon", fact: "You reached a target and collected a reading. Open the star map whenever you’re ready to explore." }]
};
