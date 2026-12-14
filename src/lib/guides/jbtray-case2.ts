import { trainingVideoUrl, type FollowLesson, type QuizItem } from "@/lib/guides/impression-training";

/** Case 2 of JB Tray 101. On-screen labels, no voice-over. */
export const JBTRAY_CASE2 = {
  id: "case2",
  pickerTitle: "Case 2",
  pickerDetail: "One-day digital denture",
  eyebrow: "Follow along · Clinical case",
  title: "JB Tray 101 · Case 2",
  subtitle: "Case 2: one-day digital denture, step by step",
  description:
    "Seven short lessons with no voice-over. The video labels most steps on screen. Watch the clip, follow the steps, answer one question. Then take the final check and print the cheat sheet.",
  pills: ["7 lessons", "About 11 min of video", "Impression → scan → 3D print"] as const,
  videoSrc: trainingVideoUrl("jbtray-101-case2-720p.mp4"),
  videoLabel: "Case 2 clinical demonstration with on-screen step labels",
  passScore: 8,
  storageKey: "jbtray101:case2",
  ctaLabel: "Order your first case",
  ctaHref: "/first-case",
  cheatTitle: "JB TRAY Case 2 — chairside cheat sheet",
  cheatLead: "One-day digital denture with the JB Tray and POP bow. Follow your kit's instructions for use.",
  readyTitle: "You finished Case 2.",
  glossaryTitle: "Words in this case",
  attribution:
    "Case 2 of the JB Tray 101 series. Step text follows the labels in the video. Always follow the instructions for use that come with your kit.",
  lessons: [
  {
    "id": "soften",
    "title": "Soften and pre-shape the tray",
    "start": 0,
    "end": 46.75,
    "goal": "Soften the JB Tray in hot water and pre-shape it before it goes in the mouth.",
    "need": [
      "Hot water at about 70 °C (158 °F)",
      "Scissors"
    ],
    "steps": [
      {
        "t": 0,
        "h": "Meet the case",
        "d": "The title slide reads “Oneday digital denture workflow with JB tray” by Prof. JB Huh. A photo and a scan of the patient's mouth follow."
      },
      {
        "t": 16.5,
        "h": "Soften the tray in hot water",
        "d": "The JB Tray softens in 70 °C (158 °F) water for about one minute."
      },
      {
        "t": 22.5,
        "h": "You have time to work",
        "d": "Once softened, you have over two minutes of working time."
      },
      {
        "t": 37,
        "h": "Trim and pre-shape",
        "d": "Trim the tray with scissors and shape it lightly with your fingers before use."
      }
    ],
    "look": [
      "The tray sits in a small hot-water container at 0:16.",
      "At 0:20 the softened tray is held up and bent gently by hand."
    ],
    "check": {
      "q": "How much working time do you have once the tray is softened?",
      "opts": [
        "Over two minutes",
        "About 10 seconds",
        "About 30 seconds"
      ],
      "a": 0,
      "why": "The on-screen label says you have over two minutes of working time."
    }
  },
  {
    "id": "adapt-upper",
    "title": "Adapt the upper tray in the mouth",
    "start": 46.75,
    "end": 67.25,
    "goal": "Place the softened upper tray gently and do the basic border molding.",
    "steps": [
      {
        "t": 49.75,
        "h": "Place it gently",
        "d": "Place the softened tray in the mouth very gently. Press lightly so it adapts to the ridge."
      },
      {
        "t": 54.5,
        "h": "Avoid strong pressure",
        "d": "Avoid strong pressure. Basic border molding can be done here."
      },
      {
        "t": 59.5,
        "h": "Trim and reshape",
        "d": "Trim excess areas and reshape as needed."
      },
      {
        "t": 62,
        "h": "If the tray turns white",
        "d": "If the tray turns white, adjust it with the denture bar (as the label reads). You can re-soften and correct it as many times as needed."
      }
    ],
    "look": [
      "The tray is clear while it is soft. White means it has cooled and stiffened."
    ],
    "check": {
      "q": "The tray has turned white while you are shaping it. What do you do?",
      "opts": [
        "Re-soften it and correct it again",
        "Throw it away",
        "Keep pressing harder"
      ],
      "a": 0,
      "why": "The label says you can re-soften and correct it as many times as needed."
    }
  },
  {
    "id": "imp-upper",
    "title": "Upper impression in two layers",
    "start": 67.25,
    "end": 202.5,
    "goal": "Take the upper impression in two steps: a first layer, then light-body silicone for the final impression.",
    "need": [
      "Silicone adhesive",
      "Heavy-body or tray-type silicone",
      "Light-body silicone",
      "Denture bar"
    ],
    "steps": [
      {
        "t": 70.25,
        "h": "Apply silicone adhesive",
        "d": "Brush silicone adhesive onto the tray."
      },
      {
        "t": 78,
        "h": "Load heavy-body or tray-type silicone",
        "d": "First, load heavy-body or tray-type silicone."
      },
      {
        "t": 83,
        "h": "What this layer does",
        "d": "This forms the borders and fills the tray."
      },
      {
        "t": 99,
        "h": "Seat the loaded tray",
        "d": "The loaded tray goes into the patient's mouth, which stays open. This part has no label."
      },
      {
        "t": 119,
        "h": "Check the first layer",
        "d": "Check for pressure spots or over-extension."
      },
      {
        "t": 126,
        "h": "Relieve those areas",
        "d": "Relieve these areas with the denture bar (as the label reads)."
      },
      {
        "t": 144.75,
        "h": "Light-body silicone",
        "d": "Then apply light-body silicone for the final impression."
      },
      {
        "t": 172,
        "h": "Seat the tray again",
        "d": "The tray goes back in and is held while it sets. This part has no label."
      },
      {
        "t": 199,
        "h": "The finished upper impression",
        "d": "A photo of the finished upper impression ends this section."
      }
    ],
    "look": [
      "At 1:46 the tray is held with the lips pulled aside.",
      "The first layer is blue. The light-body layer is pink.",
      "The first layer is checked and relieved before the pink layer goes on."
    ],
    "check": {
      "q": "In what order do the two layers go on for the upper impression?",
      "opts": [
        "Heavy-body or tray-type first, then light-body",
        "Light-body first, then heavy-body",
        "Only one layer is used"
      ],
      "a": 0,
      "why": "The labels show heavy-body or tray-type silicone first, then light-body silicone for the final impression."
    }
  },
  {
    "id": "adapt-lower",
    "title": "Prepare and adapt the lower tray",
    "start": 202.5,
    "end": 320.25,
    "goal": "Prepare the lower tray the same way, then adapt it carefully around the tongue.",
    "steps": [
      {
        "t": 206,
        "h": "Same steps as the upper",
        "d": "The same steps apply to the mandible."
      },
      {
        "t": 211.25,
        "h": "Soften, trim, pre-shape",
        "d": "Soften, trim, and pre-shape the tray."
      },
      {
        "t": 216.5,
        "h": "Trim if it is too large",
        "d": "If it's too large, trim it before inserting."
      },
      {
        "t": 256.75,
        "h": "Place it carefully",
        "d": "Place it carefully while lifting the tongue slightly."
      },
      {
        "t": 262,
        "h": "Avoid tongue pressure",
        "d": "Avoid tongue pressure."
      },
      {
        "t": 267.25,
        "h": "Press gently",
        "d": "Press gently so all edentulous areas adapt."
      },
      {
        "t": 272.5,
        "h": "Ask the patient to help",
        "d": "Have the patient help with border molding."
      },
      {
        "t": 297.75,
        "h": "Trim and reshape",
        "d": "Trim excess parts and reshape if needed."
      }
    ],
    "look": [
      "At 4:17 the tray is placed while the tongue is lifted a little.",
      "From 4:32 the patient moves the tongue and lips for border molding."
    ],
    "check": {
      "q": "What should you avoid while adapting the lower tray?",
      "opts": [
        "Tongue pressure",
        "Lifting the tongue slightly",
        "Border molding"
      ],
      "a": 0,
      "why": "The label reads “Avoid tongue pressure.”"
    }
  },
  {
    "id": "imp-lower",
    "title": "Lower impression, closed mouth",
    "start": 320.25,
    "end": 490.25,
    "goal": "Take the lower impression in two steps with the mouth closed.",
    "need": [
      "Silicone adhesive",
      "Heavy-body silicone",
      "Light-body silicone"
    ],
    "steps": [
      {
        "t": 324,
        "h": "Apply adhesive",
        "d": "Brush adhesive onto the lower tray."
      },
      {
        "t": 340,
        "h": "Heavy-body, closed mouth",
        "d": "Load heavy-body silicone and make a closed-mouth impression with border molding."
      },
      {
        "t": 403.5,
        "h": "Check the first layer",
        "d": "Check retention and relieve any pressure areas."
      },
      {
        "t": 420,
        "h": "Adhesive again",
        "d": "Adhesive goes on the first layer before the next silicone. This part has no label."
      },
      {
        "t": 436.25,
        "h": "Light-body for the final impression",
        "d": "Then apply light-body silicone for the final closed-mouth impression."
      },
      {
        "t": 456,
        "h": "Seat the tray again",
        "d": "The tray goes back in for the final impression, with the lips held. This part has no label."
      }
    ],
    "look": [
      "At 6:04 the blue heavy-body silicone shows at the lips.",
      "The first layer is cut back with a handpiece at 6:52 before the pink layer goes on."
    ],
    "check": {
      "q": "What do you do after the heavy-body layer is taken?",
      "opts": [
        "Check retention and relieve any pressure areas",
        "Skip straight to scanning",
        "Add more adhesive and nothing else"
      ],
      "a": 0,
      "why": "The label at 6:43 reads “Check retention and relieve any pressure areas.”"
    }
  },
  {
    "id": "vd-cr",
    "title": "Set the bite, attach the POP bow",
    "start": 490.25,
    "end": 581.5,
    "goal": "Check how the two impressions meet, record the bite, and attach the POP bow.",
    "need": [
      "Both impressions",
      "Bite registration silicone",
      "POP bow"
    ],
    "steps": [
      {
        "t": 493.75,
        "h": "Break the maxillary tray handle",
        "d": "Break the maxillary tray handle."
      },
      {
        "t": 496.75,
        "h": "Try both impressions in",
        "d": "Insert both impressions and evaluate vertical dimension (VD) and centric relation (CR)."
      },
      {
        "t": 503.5,
        "h": "If the back touches first",
        "d": "If the posterior tray touches first, adjust the maxillary posterior thickness or trim the mandibular retromolar pad extension."
      },
      {
        "t": 511.25,
        "h": "Reach the correct VD",
        "d": "Adjust the vertical rods or occlusal table (trim or add wax) to reach the correct VD."
      },
      {
        "t": 537,
        "h": "Guide the patient into CR",
        "d": "Use the thumb-on-chin method to guide the patient into CR."
      },
      {
        "t": 550.25,
        "h": "Record the bite",
        "d": "Once VD and CR are set, inject bite registration silicone between the trays."
      },
      {
        "t": 558.25,
        "h": "Attach the POP bow",
        "d": "Attach the POP Bow."
      },
      {
        "t": 565.75,
        "h": "Check the bow, step 1",
        "d": "Keep the POP stick parallel to the interpupillary line. Align the midline."
      },
      {
        "t": 572.25,
        "h": "Check the bow, step 2",
        "d": "Match the POP arm to Camper's line. Check symmetry from above."
      },
      {
        "t": 577.75,
        "h": "The record is complete",
        "d": "This completes the one-day impression record."
      }
    ],
    "look": [
      "At 8:48 a ruler is held against the patient's face. This part has no label.",
      "At 9:20 the bow runs across the lips with a blue upright marker in the middle."
    ],
    "check": {
      "q": "Which method guides the patient into centric relation in this video?",
      "opts": [
        "Thumb-on-chin",
        "Asking the patient to bite hard",
        "Pushing the head back"
      ],
      "a": 0,
      "why": "The label reads “Use the thumb-on-chin method to guide the patient into CR.”"
    }
  },
  {
    "id": "digital",
    "title": "Scan, design and print",
    "start": 581.5,
    "end": 686.3,
    "goal": "Scan the impressions, design the denture digitally, and 3D print it.",
    "steps": [
      {
        "t": 584.75,
        "h": "Scan the impressions",
        "d": "Scan the impressions with an intraoral or model scanner."
      },
      {
        "t": 588.75,
        "h": "Scan the maxilla with the POP bow",
        "d": "Scan the maxilla with the POP Bow to capture the occlusal plane."
      },
      {
        "t": 600.75,
        "h": "Scan the mandible",
        "d": "Scan the mandible."
      },
      {
        "t": 604.75,
        "h": "Scan the buccal borders",
        "d": "Also scan the buccal borders of both impressions for accurate bite alignment."
      },
      {
        "t": 611,
        "h": "Place the front teeth",
        "d": "Use anatomical landmarks to position the anterior teeth."
      },
      {
        "t": 615.75,
        "h": "Design the denture",
        "d": "Design the denture digitally."
      },
      {
        "t": 630.75,
        "h": "Why the JB Tray helps",
        "d": "The JB Tray records both impressions and CR accurately, making design easier."
      },
      {
        "t": 651.25,
        "h": "3D print",
        "d": "After design, 3D print the denture."
      },
      {
        "t": 658,
        "h": "The finished denture",
        "d": "Here is the completed one-day denture. Photos of it in the patient's mouth follow."
      },
      {
        "t": 681.25,
        "h": "One more use",
        "d": "JB Tray impressions can also be used to make a conventional denture."
      }
    ],
    "look": [
      "The scanner screen shows the blue impression at 9:48 and 10:01.",
      "The design software with the tooth library appears from 10:20."
    ],
    "recap": [
      [
        16.5,
        "Soften the tray: 70 °C (158 °F), about 1 minute"
      ],
      [
        49.75,
        "Adapt the upper tray gently"
      ],
      [
        70.25,
        "Upper: adhesive, heavy-body, relieve, light-body"
      ],
      [
        211.25,
        "Soften, trim and adapt the lower tray"
      ],
      [
        324,
        "Lower: adhesive, heavy-body, closed mouth"
      ],
      [
        436.25,
        "Lower: light-body for the final impression"
      ],
      [
        496.75,
        "Check VD and CR"
      ],
      [
        537,
        "Thumb-on-chin into CR"
      ],
      [
        550.25,
        "Inject bite registration silicone"
      ],
      [
        558.25,
        "Attach the POP bow"
      ],
      [
        584.75,
        "Scan the impressions"
      ],
      [
        615.75,
        "Design the denture digitally"
      ],
      [
        651.25,
        "3D print"
      ]
    ],
    "check": {
      "q": "What does scanning the maxilla with the POP bow capture?",
      "opts": [
        "The occlusal plane",
        "The water temperature",
        "The shade of the teeth"
      ],
      "a": 0,
      "why": "The label reads “Scan the maxilla with the POP Bow to capture the occlusal plane.”"
    }
  }
] as const satisfies readonly FollowLesson[],
  quiz: [
  {
    "q": "How hot is the water that softens the JB Tray, and for how long?",
    "a": "About 70 °C (158 °F) for about one minute",
    "w": [
      "About 40 °C (104 °F) for 10 minutes",
      "About 100 °C (212 °F) for 10 seconds"
    ]
  },
  {
    "q": "The tray turns white while you shape it. What do you do?",
    "a": "Re-soften it and correct it again",
    "w": [
      "Throw it away",
      "Keep pressing harder"
    ]
  },
  {
    "q": "In what order do the layers go on for the upper impression?",
    "a": "Heavy-body or tray-type first, then light-body",
    "w": [
      "Light-body first, then heavy-body",
      "Both at the same time"
    ]
  },
  {
    "q": "What do you do after the first layer is taken?",
    "a": "Check for pressure spots and relieve them",
    "w": [
      "Go straight to scanning",
      "Add more adhesive only"
    ]
  },
  {
    "q": "What should you avoid while adapting the lower tray?",
    "a": "Tongue pressure",
    "w": [
      "Lifting the tongue slightly",
      "Border molding"
    ]
  },
  {
    "q": "Which tray handle is broken before the bite check?",
    "a": "The maxillary tray handle",
    "w": [
      "The mandibular tray handle",
      "Neither handle"
    ]
  },
  {
    "q": "The posterior tray touches first. What is one fix?",
    "a": "Adjust the maxillary posterior thickness",
    "w": [
      "Add more adhesive",
      "Close the patient's mouth harder"
    ]
  },
  {
    "q": "Which method guides the patient into centric relation?",
    "a": "Thumb-on-chin",
    "w": [
      "Asking the patient to bite hard",
      "Pushing the head back"
    ]
  },
  {
    "q": "What should the POP stick be parallel to?",
    "a": "The interpupillary line",
    "w": [
      "The floor of the room",
      "The patient's nose"
    ]
  },
  {
    "q": "Why scan the maxilla with the POP bow?",
    "a": "To capture the occlusal plane",
    "w": [
      "To soften the tray",
      "To trim the border"
    ]
  }
] as const satisfies readonly QuizItem[],
  cues: [] as const,
  glossary: [
  {
    "term": "Border molding",
    "detail": "Pressing the softened tray in the mouth so its edge follows the patient's soft tissue."
  },
  {
    "term": "Heavy-body (tray-type) silicone",
    "detail": "The first, thicker layer. It forms the borders and fills the tray (blue in the video)."
  },
  {
    "term": "Light-body silicone",
    "detail": "The thinner second layer for the final impression (pink in the video)."
  },
  {
    "term": "Closed-mouth impression",
    "detail": "The patient closes with the loaded tray in place. The video uses this for the lower arch."
  },
  {
    "term": "Vertical dimension (VD)",
    "detail": "How far apart the upper and lower jaws are when the mouth is closed."
  },
  {
    "term": "Centric relation (CR)",
    "detail": "A reference position of the jaws used when recording the bite."
  },
  {
    "term": "POP bow",
    "detail": "A bow attached at the lips. Its stick and arm show the midline and the occlusal plane."
  },
  {
    "term": "Camper's line",
    "detail": "A reference line from the nose to the ear. The POP arm is matched to it."
  },
  {
    "term": "Interpupillary line",
    "detail": "An imaginary line between the pupils. The POP stick stays parallel to it."
  }
] as const,
  cheat: [
  {
    "title": "1. Soften the tray",
    "items": [
      "About 70 °C (158 °F) water, about 1 minute",
      "Over two minutes of working time",
      "Trim with scissors, pre-shape with fingers",
      "Turned white? Re-soften and correct"
    ]
  },
  {
    "title": "2. Upper impression",
    "ordered": true,
    "items": [
      "Place gently, press lightly, no strong pressure",
      "Silicone adhesive",
      "Heavy-body or tray-type silicone",
      "Check pressure spots and over-extension, relieve",
      "Light-body silicone for the final impression"
    ]
  },
  {
    "title": "3. Lower tray",
    "items": [
      "Same steps as the upper",
      "Trim first if too large",
      "Lift the tongue slightly. Avoid tongue pressure",
      "Press gently. Patient helps with border molding"
    ]
  },
  {
    "title": "4. Lower impression (closed mouth)",
    "ordered": true,
    "items": [
      "Adhesive",
      "Heavy-body silicone, closed mouth, border molding",
      "Check retention, relieve pressure areas",
      "Light-body silicone for the final impression"
    ]
  },
  {
    "title": "5. Bite and POP bow",
    "items": [
      "Break the maxillary tray handle",
      "Evaluate VD and CR with both impressions in",
      "Back touches first? Adjust posterior thickness or trim the retromolar pad extension",
      "Thumb-on-chin into CR, then inject bite registration silicone",
      "POP stick parallel to the interpupillary line, midline aligned, arm on Camper's line"
    ]
  },
  {
    "title": "6. Scan, design, print",
    "items": [
      "Scan both impressions and their buccal borders",
      "Scan the maxilla with the POP bow for the occlusal plane",
      "Design digitally, then 3D print"
    ]
  }
] as const,
};
