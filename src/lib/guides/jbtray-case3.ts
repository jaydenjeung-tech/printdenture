import { trainingVideoUrl, type FollowLesson, type QuizItem } from "@/lib/guides/impression-training";

/** Case 3 of JB Tray 101. On-screen captions, no voice-over. */
export const JBTRAY_CASE3 = {
  id: "case3",
  pickerTitle: "Case 3",
  pickerDetail: "Lower denture, existing upper",
  eyebrow: "Follow along · Clinical case",
  title: "JB Tray 101 · Case 3",
  subtitle: "Case 3: lower denture with the JB Tray, step by step",
  description:
    "Seven short lessons with no voice-over. The clinician explains every step in on-screen captions. Watch the clip, follow the steps, answer one question. Then take the final check and print the cheat sheet.",
  pills: ["7 lessons", "About 11 min of video", "Lower arch · Existing upper denture"] as const,
  videoSrc: trainingVideoUrl("jbtray-101-case3-720p.mp4"),
  videoLabel: "Case 3 clinical demonstration with on-screen step labels",
  passScore: 8,
  storageKey: "jbtray101:case3",
  ctaLabel: "Order your first case",
  ctaHref: "/first-case",
  cheatTitle: "JB TRAY Case 3 — chairside cheat sheet",
  cheatLead: "Lower denture with the JB Tray, existing upper denture kept. Follow your kit's instructions for use.",
  readyTitle: "You finished Case 3.",
  glossaryTitle: "Words in this case",
  attribution:
    "Case 3 of the JB Tray 101 series. Step text follows the labels in the video. Always follow the instructions for use that come with your kit.",
  lessons: [
  {
    "id": "soften",
    "title": "Soften and pre-shape the tray",
    "start": 0,
    "end": 75.75,
    "goal": "Soften the lower JB Tray, shape it by hand, and trim it before it goes in the mouth.",
    "need": [
      "Hot water above 70 °C (158 °F)",
      "Scissors"
    ],
    "steps": [
      {
        "t": 0,
        "h": "Meet the case",
        "d": "The title slide reads “JB tray, pf.Huh”. The treatment plan follows: the upper arch keeps the existing denture, and the lower arch gets a new denture."
      },
      {
        "t": 10,
        "h": "Soften the lower tray",
        "d": "First, place the lower JB Tray in hot water above 70 °C (158 °F) for about 1 minute."
      },
      {
        "t": 15,
        "h": "Wait for it to turn clear",
        "d": "Once fully softened, the white material becomes completely transparent."
      },
      {
        "t": 33.5,
        "h": "Do not rush",
        "d": "At first, the tray will feel too floppy to use immediately. So don't rush."
      },
      {
        "t": 39,
        "h": "Mold it by hand",
        "d": "Slowly mold it with your hands until it gains a slight resistance."
      },
      {
        "t": 46.75,
        "h": "Check the anatomy and trim",
        "d": "Check the patient's anatomy carefully. Trim excessive areas with scissors, and gently stretch short borders with your fingers."
      },
      {
        "t": 67.75,
        "h": "It starts to firm up",
        "d": "After about 30 seconds, the material starts to gain some firmness."
      }
    ],
    "look": [
      "At 0:15 the tray is held up. The white material turns clear as it softens.",
      "The tray is shaped outside the mouth, with both hands, before it is tried in."
    ],
    "check": {
      "q": "The tray has just come out of the hot water. How does it feel?",
      "opts": [
        "Too floppy to use right away, so don't rush",
        "Hard and ready to seat",
        "Perfectly firm"
      ],
      "a": 0,
      "why": "The label says it will feel too floppy to use immediately, so don't rush."
    }
  },
  {
    "id": "adapt",
    "title": "Place and adapt the tray",
    "start": 75.75,
    "end": 163,
    "goal": "Seat the tray on the lower ridge and press it into place, with extra care at the retromolar pad.",
    "steps": [
      {
        "t": 75.75,
        "h": "Place it on the ridge",
        "d": "At this stage, carefully place the tray onto the mandibular edentulous ridge while slightly lifting the tongue."
      },
      {
        "t": 83.75,
        "h": "Go slowly",
        "d": "Do not push too hard or insert it too quickly. Slow and gentle placement is the key."
      },
      {
        "t": 91.75,
        "h": "Retromolar pad area",
        "d": "Now pay special attention to the retromolar pad area. Use your fingers to gently press and adapt the tray repeatedly."
      },
      {
        "t": 101.75,
        "h": "Why this area is hard",
        "d": "This area often lifts because of patient movement, which can reduce impression stability. So take your time and improve the adaptation gradually."
      },
      {
        "t": 115,
        "h": "Extend a short border",
        "d": "If any border feels short, you can extend it simply by pulling with your fingers. The working time is over 2 minutes, so there's no need to hurry."
      },
      {
        "t": 126.25,
        "h": "Feel the retention",
        "d": "Even at this stage, you can already feel some retention from the tray."
      },
      {
        "t": 141.25,
        "h": "Trim before it hardens",
        "d": "Before the material completely hardens, trim excessive areas with scissors."
      }
    ],
    "look": [
      "At 1:36 the tray is pressed at the back of the lower ridge with the lips and cheek held aside.",
      "At 2:20 the tray is out of the mouth and trimmed with scissors."
    ],
    "check": {
      "q": "Which area gets special attention while adapting the tray?",
      "opts": [
        "The retromolar pad area",
        "The midline of the lip",
        "The tip of the tongue"
      ],
      "a": 0,
      "why": "The label reads “Now pay special attention to the retromolar pad area.”"
    }
  },
  {
    "id": "selective",
    "title": "Selective border molding with a torch",
    "start": 163,
    "end": 328.5,
    "goal": "Soften only the spots that need adjusting, and mold the border the usual way.",
    "need": [
      "Torch",
      "A little water for cooling"
    ],
    "steps": [
      {
        "t": 163,
        "h": "Selective border molding",
        "d": "Now let's do selective border molding."
      },
      {
        "t": 170.5,
        "h": "Heat only one spot",
        "d": "By lightly heating specific areas with a torch, only those parts become soft again and flowable enough for border molding."
      },
      {
        "t": 178.5,
        "h": "Do not overheat",
        "d": "Do not overheat or burn the material. Use intermittent heat, just like when working with modeling compound."
      },
      {
        "t": 193.75,
        "h": "What you should see",
        "d": "You can see the material becoming transparent and flexible again. Now selective border molding is possible."
      },
      {
        "t": 198.75,
        "h": "Take your time",
        "d": "One of the biggest advantages of JB Tray is the long working time, so work slowly and comfortably."
      },
      {
        "t": 204.5,
        "h": "If it feels too hot",
        "d": "If the tray feels too hot for the patient, simply cool the surface with a little water."
      },
      {
        "t": 212.75,
        "h": "Careful with the torch",
        "d": "And be careful with the torch. The concept is exactly the same as conventional modeling compound border molding."
      },
      {
        "t": 222.5,
        "h": "Mold the border",
        "d": "Perform border molding in the usual way."
      },
      {
        "t": 225.5,
        "h": "Retromolar pad again",
        "d": "Again, gently press the retromolar pad area with your fingers to improve adaptation. This step is extremely important."
      },
      {
        "t": 248.5,
        "h": "Trim and continue",
        "d": "Trim excessive areas with scissors, and continue selective border molding wherever additional adaptation is needed."
      },
      {
        "t": 259,
        "h": "One section at a time",
        "d": "Don't try to perfect everything at once. Work section by section, slowly and carefully."
      },
      {
        "t": 280,
        "h": "Keep checking the pad",
        "d": "And as I mentioned earlier, keep checking and pressing the retromolar pad area repeatedly. That part is critical."
      },
      {
        "t": 297.25,
        "h": "Feel the retention",
        "d": "With conventional border molding techniques, you can already feel good retention from the tray itself."
      },
      {
        "t": 307,
        "h": "No extra material needed",
        "d": "No additional border molding material is necessary. The tray itself functions as the border molding material."
      }
    ],
    "look": [
      "At 2:44 the torch is held next to the tray, which is out of the mouth.",
      "At 3:28 the heated tray is back in the mouth and the fingers press the border into place."
    ],
    "check": {
      "q": "How do you soften just one spot of the hardened tray?",
      "opts": [
        "Lightly heat it with a torch, using intermittent heat",
        "Soak the whole tray again for ten minutes",
        "Scrape it with a scalpel"
      ],
      "a": 0,
      "why": "The labels say to lightly heat specific areas with a torch and use intermittent heat."
    }
  },
  {
    "id": "refine",
    "title": "Refine the hardened tray",
    "start": 328.5,
    "end": 480.25,
    "goal": "Trim the hardened tray like a custom tray, smooth it, and check it in the mouth.",
    "need": [
      "Denture bur",
      "Torch or hot water"
    ],
    "steps": [
      {
        "t": 328.5,
        "h": "Refine with a bur",
        "d": "Once the tray is fully hardened, refine it using a denture bur."
      },
      {
        "t": 332.5,
        "h": "Same as a custom tray",
        "d": "The process is basically the same as trimming a conventional custom tray. Reduce excessive borders and smooth thick areas."
      },
      {
        "t": 347.5,
        "h": "Relieve problem areas",
        "d": "Any area likely to create undercuts or excessive pressure should be properly relieved."
      },
      {
        "t": 357.5,
        "h": "Know custom tray design",
        "d": "So having a good understanding of custom tray design definitely helps."
      },
      {
        "t": 432.25,
        "h": "If the surface feels rough",
        "d": "After trimming with a denture bur, the surface may feel rough."
      },
      {
        "t": 438,
        "h": "Smooth it again",
        "d": "In that case, briefly dip the tray into hot water or lightly heat the surface with a torch. The surface becomes smooth again very easily."
      },
      {
        "t": 452,
        "h": "Try it in again",
        "d": "Then place the tray back in the mouth and check for sore spots and overall stability."
      }
    ],
    "look": [
      "From 6:00 the tray is trimmed inside a dust-collection box.",
      "At 7:20 a small torch is held next to the tray to smooth it."
    ],
    "check": {
      "q": "What do you use to refine the tray once it is fully hardened?",
      "opts": [
        "A denture bur",
        "A scalpel",
        "Only your fingers"
      ],
      "a": 0,
      "why": "The label reads “refine it using a denture bur.”"
    }
  },
  {
    "id": "primary",
    "title": "Primary impression, one-step border molding",
    "start": 480.25,
    "end": 535.5,
    "goal": "Take the primary impression with tray-type or heavy-body silicone.",
    "need": [
      "Tray-type or heavy-body silicone",
      "Denture bur"
    ],
    "steps": [
      {
        "t": 480.25,
        "h": "Primary impression",
        "d": "Now let's make the primary impression."
      },
      {
        "t": 485.25,
        "h": "One-step border molding",
        "d": "You can think of this as a silicone one-step border molding technique."
      },
      {
        "t": 491.25,
        "h": "Pick the material",
        "d": "Use a tray-type or heavy-body silicone impression material."
      },
      {
        "t": 505.25,
        "h": "Seat the tray",
        "d": "Ask the patient to close gently while seating the tray."
      },
      {
        "t": 515.25,
        "h": "Look for pressure spots",
        "d": "If any area is under excessive pressure, the tray material will show through. Those areas should be relieved with a denture bur."
      },
      {
        "t": 529.75,
        "h": "Good result here",
        "d": "In this case, we already adjusted the tray carefully, so there are no pressure spots. The adaptation looks excellent."
      }
    ],
    "look": [
      "A spot where the tray material shows through the silicone means too much pressure there."
    ],
    "check": {
      "q": "Which material is used for the primary impression?",
      "opts": [
        "Tray-type or heavy-body silicone",
        "Light-body silicone only",
        "Plaster"
      ],
      "a": 0,
      "why": "The label reads “Use a tray-type or heavy-body silicone impression material.”"
    }
  },
  {
    "id": "wash",
    "title": "Wash impression with the mouth closed",
    "start": 535.5,
    "end": 590.5,
    "goal": "Add the light-body wash and hold the tray steady while the patient closes.",
    "need": [
      "Light-body silicone"
    ],
    "steps": [
      {
        "t": 535.5,
        "h": "Light-body wash",
        "d": "Next, apply light-body silicone and make the wash impression in the conventional way."
      },
      {
        "t": 547,
        "h": "Closed-mouth impression",
        "d": "For the closed-mouth impression, ask the patient to close gently. You may stabilize the tray by hand or guide the patient into occlusion with the upper denture."
      },
      {
        "t": 558.5,
        "h": "What was done here",
        "d": "In this patient, the existing maxillary denture did not occlude stably, so I supported the tray manually."
      }
    ],
    "look": [
      "The clinician holds the tray with the fingers while the patient closes gently."
    ],
    "check": {
      "q": "The existing upper denture did not occlude stably. What was done?",
      "opts": [
        "The tray was supported by hand",
        "The upper denture was remade first",
        "The impression was skipped"
      ],
      "a": 0,
      "why": "The label reads “I supported the tray manually.”"
    }
  },
  {
    "id": "jaw",
    "title": "Record the jaw relation",
    "start": 590.5,
    "end": 690.9,
    "goal": "Adjust the tray for vertical dimension and record the jaw relation against the existing upper denture.",
    "need": [
      "Bite registration silicone",
      "Denture bur"
    ],
    "steps": [
      {
        "t": 590.5,
        "h": "Impression complete",
        "d": "The mandibular impression is completed, and we can proceed to jaw relation recording."
      },
      {
        "t": 595.25,
        "h": "Made against the upper denture",
        "d": "This mandibular impression was made against the patient's existing maxillary denture."
      },
      {
        "t": 604,
        "h": "The rods did not fit",
        "d": "However, the vertical dimension rods did not contact properly, and the interarch space was too limited."
      },
      {
        "t": 611.5,
        "h": "Remove the rods",
        "d": "So first, I removed all the vertical dimension rods from the mandibular tray and reduced the excessive extension around the retromolar pad area."
      },
      {
        "t": 621.5,
        "h": "Why the pad matters",
        "d": "If that area is too long, it becomes difficult to find a stable vertical dimension and centric relation."
      },
      {
        "t": 633.25,
        "h": "Adjust the tray, not wax",
        "d": "In this patient, the vertical space was extremely limited. So instead of adding wax, I adjusted the tray itself to establish the vertical dimension."
      },
      {
        "t": 643.5,
        "h": "When this works",
        "d": "As long as stable bilateral stops can be achieved, this method works very well."
      },
      {
        "t": 647.5,
        "h": "When to add wax",
        "d": "If the occlusion is unstable, however, adding wax to create a stable occlusal rim is recommended."
      },
      {
        "t": 653.25,
        "h": "Record the bite",
        "d": "After determining the vertical dimension and practicing centric relation guidance, we recorded the jaw relation using silicone bite registration material."
      },
      {
        "t": 661.25,
        "h": "Upper denture stays",
        "d": "Honestly, I wanted to remake the upper denture as well, but the patient preferred to continue using the existing one."
      },
      {
        "t": 669.5,
        "h": "Keep the original upper",
        "d": "So we recorded the jaw relation while maintaining the original maxillary denture."
      },
      {
        "t": 678,
        "h": "No POP bow here",
        "d": "And since the maxillary teeth were already present, there was no need to use a POP Bow in this case."
      },
      {
        "t": 684,
        "h": "Finish",
        "d": "A “Thank you” slide shows photos of the records and a denture."
      }
    ],
    "look": [
      "At 10:12 and 10:32 the tray is trimmed in the dust box.",
      "At 10:53 bite registration silicone is injected between the arches. The patient's face is blurred from 10:16 on."
    ],
    "recap": [
      [
        10,
        "Soften the lower tray above 70 °C (158 °F), about 1 minute"
      ],
      [
        46.75,
        "Check anatomy, trim, stretch short borders"
      ],
      [
        75.75,
        "Place gently on the ridge, press the retromolar pad"
      ],
      [
        163,
        "Selective border molding with a torch"
      ],
      [
        328.5,
        "Refine the hardened tray with a denture bur"
      ],
      [
        432.25,
        "Smooth a rough surface with hot water or a torch"
      ],
      [
        480.25,
        "Primary impression: tray-type or heavy-body"
      ],
      [
        535.5,
        "Wash impression with light-body silicone"
      ],
      [
        595.25,
        "Adjust the tray for vertical dimension"
      ],
      [
        653.25,
        "Record the jaw relation with bite registration silicone"
      ]
    ],
    "check": {
      "q": "Why was no POP bow used in this case?",
      "opts": [
        "The maxillary teeth were already present",
        "The patient refused it",
        "It does not work on the lower arch"
      ],
      "a": 0,
      "why": "The label reads “since the maxillary teeth were already present, there was no need to use a POP Bow in this case.”"
    }
  }
] as const satisfies readonly FollowLesson[],
  quiz: [
  {
    "q": "How hot is the water that softens the lower tray, and for how long?",
    "a": "Above 70 °C (158 °F) for about 1 minute",
    "w": [
      "About 40 °C (104 °F) for 10 minutes",
      "Cold water for 1 minute"
    ]
  },
  {
    "q": "How do you know the tray is fully softened?",
    "a": "The white material becomes completely transparent",
    "w": [
      "It turns bright white",
      "It feels hard"
    ]
  },
  {
    "q": "When is the tray placed on the ridge?",
    "a": "After about 30 seconds, once it gains some firmness",
    "w": [
      "Right away, while very floppy",
      "After it has hardened completely"
    ]
  },
  {
    "q": "Which area gets special attention while adapting the tray?",
    "a": "The retromolar pad area",
    "w": [
      "The midline of the lip",
      "The tip of the tongue"
    ]
  },
  {
    "q": "How long is the working time?",
    "a": "Over 2 minutes",
    "w": [
      "About 10 seconds",
      "About 30 seconds"
    ]
  },
  {
    "q": "How is one spot softened again for selective border molding?",
    "a": "Lightly heat it with a torch, using intermittent heat",
    "w": [
      "Soak the whole tray again for 10 minutes",
      "Scrape it with a scalpel"
    ]
  },
  {
    "q": "The tray feels too hot for the patient. What do you do?",
    "a": "Cool the surface with a little water",
    "w": [
      "Press harder",
      "Keep going and ignore it"
    ]
  },
  {
    "q": "What refines the tray once it is fully hardened?",
    "a": "A denture bur",
    "w": [
      "A scalpel",
      "Only your fingers"
    ]
  },
  {
    "q": "The trimmed surface feels rough. What smooths it again?",
    "a": "A brief dip in hot water or a light pass with a torch",
    "w": [
      "Sandpaper only",
      "Nothing, leave it rough"
    ]
  },
  {
    "q": "Why was no POP bow used in this case?",
    "a": "The maxillary teeth were already present",
    "w": [
      "The patient refused it",
      "It does not work on the lower arch"
    ]
  }
] as const satisfies readonly QuizItem[],
  cues: [] as const,
  glossary: [
  {
    "term": "Retromolar pad",
    "detail": "The soft pad of tissue at the back of the lower ridge. The video says to press and adapt the tray here again and again."
  },
  {
    "term": "Selective border molding",
    "detail": "Warming one spot of the tray with a torch so only that part softens and can be molded again."
  },
  {
    "term": "Intermittent heat",
    "detail": "Short bursts of heat with pauses in between, so the material is never overheated or burned."
  },
  {
    "term": "Denture bur",
    "detail": "A rotary cutting tool used to trim and refine the hardened tray."
  },
  {
    "term": "Primary impression",
    "detail": "The first impression, taken with tray-type or heavy-body silicone."
  },
  {
    "term": "Wash impression",
    "detail": "The second thin layer of light-body silicone over the first impression."
  },
  {
    "term": "Vertical dimension rods",
    "detail": "Rods on the tray that set how far apart the jaws sit when closed."
  },
  {
    "term": "Bite registration silicone",
    "detail": "A silicone injected between the arches to record the jaw relation."
  },
  {
    "term": "POP bow",
    "detail": "A bow used in other cases to show the occlusal plane. Not needed here because the upper teeth were already present."
  }
] as const,
  cheat: [
  {
    "title": "1. Soften",
    "items": [
      "Hot water above 70 °C (158 °F), about 1 minute",
      "Clear = fully softened",
      "Floppy at first. Do not rush",
      "Mold by hand until slight resistance"
    ]
  },
  {
    "title": "2. Trim and place",
    "items": [
      "Check anatomy, trim with scissors, stretch short borders",
      "About 30 seconds: starts to firm up",
      "Place gently on the ridge, tongue slightly lifted",
      "Press the retromolar pad area repeatedly"
    ]
  },
  {
    "title": "3. Selective border molding",
    "items": [
      "Torch, light and intermittent. Never overheat",
      "Too hot for the patient? Cool with a little water",
      "Work section by section",
      "Working time over 2 minutes"
    ]
  },
  {
    "title": "4. Refine",
    "items": [
      "Hardened: refine with a denture bur",
      "Relieve undercuts and excess pressure",
      "Rough surface: hot water dip or light torch",
      "Try in again, check sore spots and stability"
    ]
  },
  {
    "title": "5. Impression",
    "ordered": true,
    "items": [
      "Tray-type or heavy-body silicone",
      "Patient closes gently",
      "Tray material showing through = too much pressure, relieve with a bur",
      "Light-body wash impression"
    ]
  },
  {
    "title": "6. Jaw relation",
    "items": [
      "Rods not touching? Remove them, shorten the retromolar extension",
      "Stable bilateral stops: adjust the tray",
      "Unstable: add wax for an occlusal rim",
      "Record with bite registration silicone",
      "No POP bow if upper teeth are present"
    ]
  }
] as const,
};
