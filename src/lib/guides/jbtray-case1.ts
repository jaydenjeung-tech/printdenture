import { trainingVideoUrl, type FollowLesson, type QuizItem } from "@/lib/guides/impression-training";

/** Case 1 of JB Tray 101. On-screen labels, no voice-over. */
export const JBTRAY_CASE1 = {
  id: "case1",
  pickerTitle: "Case 1",
  pickerDetail: "One-visit temporary denture",
  eyebrow: "Follow along · Clinical case",
  title: "JB Tray 101 · Case 1",
  subtitle: "Case 1: one-visit temporary denture, step by step",
  description:
    "Six short lessons with no voice-over. The video labels every step on screen. Watch the clip, follow the steps, answer one question. Then take the final check and print the cheat sheet.",
  pills: ["6 lessons", "About 7 min of video", "Upper + lower tray"] as const,
  videoSrc: trainingVideoUrl("jbtray-101-case1-720p.mp4"),
  videoLabel: "Case 1 clinical demonstration with on-screen step labels",
  passScore: 7,
  storageKey: "jbtray101:case1",
  ctaLabel: "Order your first case",
  ctaHref: "/first-case",
  cheatTitle: "JB TRAY Case 1 — chairside cheat sheet",
  cheatLead: "One-visit temporary denture with the JB Tray and POP bow. Follow your kit's instructions for use.",
  readyTitle: "You finished Case 1.",
  glossaryTitle: "Words in this case",
  attribution:
    "Case 1 of the JB Tray 101 series. Tips marked from the lecture come from the JB Tray lecture video. Always follow the instructions for use that come with your kit.",
  lessons: [
  {
    "id": "prep-upper",
    "title": "Prepare the upper tray",
    "start": 0,
    "end": 55.5,
    "goal": "Check the mouth, soften the upper tray, and shape its border.",
    "need": [
      "Hot water at 70–75 °C (158–167 °F)",
      "Scissors"
    ],
    "steps": [
      {
        "t": 5,
        "h": "Intraoral examination",
        "d": "Look at the mouth first. This patient has no teeth in either arch."
      },
      {
        "t": 13,
        "h": "Soften the upper tray",
        "d": "Soak the upper tray in hot water: 70–75 °C (158–167 °F) for about 1 minute."
      },
      {
        "t": 18,
        "h": "Shape the tray in the mouth",
        "d": "The label reads “Application of upper jaw (shaping of tray)”. The softened tray is pressed into place while the lips are held back."
      },
      {
        "t": 39.5,
        "h": "Trim the border with scissors",
        "d": "The tray comes out and its border is trimmed with scissors."
      },
      {
        "t": 43.5,
        "h": "Shape it again",
        "d": "The tray goes back into the mouth for another round of shaping."
      }
    ],
    "look": [
      "The softened tray looks clear at 0:14.",
      "Shaping happens twice, with trimming in between."
    ],
    "tips": [
      "After about a minute the tray becomes fully transparent. That is the cue that it is ready.",
      "Border molding takes about two minutes. Go slowly."
    ],
    "check": {
      "q": "How hot, and for how long, is the upper tray softened?",
      "opts": [
        "70–75 °C (158–167 °F) for about 1 minute",
        "40–45 °C (104–113 °F) for about 5 minutes",
        "100 °C (212 °F) for 10 seconds"
      ],
      "a": 0,
      "why": "The on-screen label says 70–75 °C, 158–167 °F, about 1 minute."
    }
  },
  {
    "id": "imp-upper",
    "title": "Upper impression, open mouth",
    "start": 55.5,
    "end": 146,
    "goal": "Take the upper impression in two silicone layers.",
    "need": [
      "Silicone adhesive",
      "Tray-type silicone impression material",
      "Light-body silicone impression material",
      "Cross-cut denture bur"
    ],
    "steps": [
      {
        "t": 55.5,
        "h": "Adhesive and tray-type silicone",
        "d": "Apply silicone adhesive to the tray, then load it with tray-type silicone impression material."
      },
      {
        "t": 72.8,
        "h": "Open-mouth impression",
        "d": "Seat the loaded tray and take the impression with the mouth open. The label reads “Open-mouth impression technique”."
      },
      {
        "t": 93.5,
        "h": "Trim the border with a cross-cut bur",
        "d": "Take the impression out and trim its border with a cross-cut denture bur."
      },
      {
        "t": 106,
        "h": "Adhesive and light-body silicone",
        "d": "Apply silicone adhesive and light-body silicone impression material over the first layer."
      },
      {
        "t": 122,
        "h": "Take the final upper impression",
        "d": "Seat the tray again, with the mouth open."
      }
    ],
    "look": [
      "At 1:52 the blue first layer has a thin red-brown layer on top.",
      "The impression is trimmed between the first and second layers."
    ],
    "check": {
      "q": "In what order do the two silicone layers go on?",
      "opts": [
        "Tray-type first, then light-body",
        "Light-body first, then tray-type",
        "Only one layer is used"
      ],
      "a": 0,
      "why": "The labels show tray-type silicone first, then light-body silicone for the final layer."
    }
  },
  {
    "id": "prep-lower",
    "title": "Prepare the lower tray",
    "start": 146,
    "end": 206,
    "goal": "Soften the lower tray and shape its border.",
    "need": [
      "Hot water at 70–75 °C (158–167 °F)",
      "Scissors"
    ],
    "steps": [
      {
        "t": 146,
        "h": "Soften the lower tray",
        "d": "Same as the upper tray: 70–75 °C (158–167 °F) for about 1 minute."
      },
      {
        "t": 163,
        "h": "Shape the tray in the mouth",
        "d": "The label reads “Application of lower jaw (shaping of tray)”."
      },
      {
        "t": 184,
        "h": "Trim the border with scissors",
        "d": "Take the tray out and trim its border with scissors."
      },
      {
        "t": 195.5,
        "h": "Shape it again",
        "d": "Put the tray back in for another round of shaping."
      }
    ],
    "look": [
      "The softened lower tray looks clear at 2:30."
    ],
    "tips": [
      "Start by pressing the tray in the retromolar pad area. Then work along the tongue-side border and ask the patient to move their tongue gently."
    ],
    "check": {
      "q": "Which tool trims the border of the softened lower tray in this clip?",
      "opts": [
        "Scissors",
        "A cross-cut denture bur",
        "A scalpel"
      ],
      "a": 0,
      "why": "The label at 3:04 reads “Trimming the border with scissors”."
    }
  },
  {
    "id": "imp-lower",
    "title": "Lower impression, closed mouth",
    "start": 206,
    "end": 327.5,
    "goal": "Check vertical dimension, then take the lower impression in two silicone layers with the mouth closed.",
    "need": [
      "Silicone adhesive",
      "Tray-type silicone impression material",
      "Light-body silicone impression material",
      "Cross-cut denture bur"
    ],
    "steps": [
      {
        "t": 206,
        "h": "Vertical dimension check",
        "d": "Before any silicone goes on, check the vertical dimension with the tray in the mouth."
      },
      {
        "t": 215.5,
        "h": "Adhesive and tray-type silicone",
        "d": "Apply silicone adhesive to the tray, then load it with tray-type silicone impression material."
      },
      {
        "t": 232,
        "h": "Closed-mouth impression",
        "d": "Seat the loaded tray and let the patient close. The label reads “Closed-mouth impression technique”."
      },
      {
        "t": 252,
        "h": "Trim the border with a cross-cut bur",
        "d": "Take the impression out and trim its border with a cross-cut denture bur."
      },
      {
        "t": 290,
        "h": "Adhesive and light-body silicone",
        "d": "Apply silicone adhesive and light-body silicone impression material over the first layer."
      },
      {
        "t": 302,
        "h": "Take the final lower impression",
        "d": "Seat the tray again and let the patient close."
      }
    ],
    "look": [
      "The patient's mouth is open in the upper clip (1:20) and closed in the lower clip (4:00)."
    ],
    "tips": [
      "Let the patient close naturally in their habitual bite position.",
      "For the cheek-side border, ask the patient to alternate between “oo” and “ee”.",
      "Avoid opening too wide, because that can distort the impression."
    ],
    "check": {
      "q": "Which arch is taken with the closed-mouth technique in this video?",
      "opts": [
        "The lower arch",
        "The upper arch",
        "Both arches"
      ],
      "a": 0,
      "why": "The upper impression is labeled open-mouth. The lower impression is labeled closed-mouth."
    }
  },
  {
    "id": "bite",
    "title": "Set the bite and attach the POP bow",
    "start": 327.5,
    "end": 389.5,
    "goal": "Adjust vertical dimension, record centric relation, and mark the occlusal plane with the POP bow.",
    "steps": [
      {
        "t": 327.5,
        "h": "Adjust the vertical dimension",
        "d": "A bur is used on the tray to adjust vertical dimension. The label reads “Adjustment of vertical dimension”."
      },
      {
        "t": 346.5,
        "h": "Decide VD and record centric relation",
        "d": "The vertical dimension is decided and centric relation is recorded. The clips show the patient's face from the front and from the side."
      },
      {
        "t": 367,
        "h": "Apply the POP bow",
        "d": "The POP bow is attached at the lips to indicate the occlusal plane. A blue upright marker rises from the center of the bow."
      }
    ],
    "look": [
      "At 6:17 the bow runs straight across the lips with the blue marker in the middle."
    ],
    "tips": [
      "Guide the jaw gently into centric relation. Do not use excessive force.",
      "The POP bow sends the occlusal plane, the midline and the upper lip position to the lab."
    ],
    "check": {
      "q": "What is the POP bow used for in this video?",
      "opts": [
        "Indicating the occlusal plane",
        "Softening the tray",
        "Measuring water temperature"
      ],
      "a": 0,
      "why": "The label reads “POP bow application for indicating occlusal plane”."
    }
  },
  {
    "id": "deliver",
    "title": "Deliver the temporary denture",
    "start": 389.5,
    "end": 413.5,
    "goal": "See the finished temporary denture placed in the mouth, and review the whole workflow.",
    "steps": [
      {
        "t": 389.5,
        "h": "Temporary denture delivery",
        "d": "The finished temporary denture is placed in the patient's mouth. The clip does not show the printing and finishing steps. It jumps from the records to the finished denture."
      }
    ],
    "recap": [
      [
        5,
        "Intraoral examination"
      ],
      [
        13,
        "Soften the upper tray"
      ],
      [
        18,
        "Shape and trim the upper tray"
      ],
      [
        55.5,
        "Upper impression: tray-type silicone"
      ],
      [
        93.5,
        "Trim the border with a cross-cut bur"
      ],
      [
        106,
        "Upper impression: light-body silicone"
      ],
      [
        146,
        "Soften, shape and trim the lower tray"
      ],
      [
        206,
        "Vertical dimension check"
      ],
      [
        215.5,
        "Lower impression: tray-type silicone, closed mouth"
      ],
      [
        290,
        "Lower impression: light-body silicone"
      ],
      [
        327.5,
        "Adjust VD, record centric relation"
      ],
      [
        367,
        "Apply the POP bow"
      ],
      [
        389.5,
        "Deliver the temporary denture"
      ]
    ],
    "check": {
      "q": "What is the last clinical step shown in the video?",
      "opts": [
        "Temporary denture delivery",
        "Open-mouth impression",
        "Intraoral examination"
      ],
      "a": 0,
      "why": "The video ends with the temporary denture delivery."
    }
  }
] as const satisfies readonly FollowLesson[],
  quiz: [
  {
    "q": "How hot, and for how long, are the trays softened?",
    "a": "70–75 °C (158–167 °F) for about 1 minute",
    "w": [
      "40–45 °C (104–113 °F) for about 5 minutes",
      "100 °C (212 °F) for 10 seconds"
    ]
  },
  {
    "q": "In what order do the two silicone layers go on?",
    "a": "Tray-type first, then light-body",
    "w": [
      "Light-body first, then tray-type",
      "Both at the same time"
    ]
  },
  {
    "q": "Which tool trims the border of the silicone impression after the first layer?",
    "a": "Cross-cut denture bur",
    "w": [
      "A scalpel",
      "A spatula"
    ]
  },
  {
    "q": "Which arch is taken with the open-mouth technique?",
    "a": "The upper arch",
    "w": [
      "The lower arch",
      "Neither"
    ]
  },
  {
    "q": "When is vertical dimension checked for the lower impression?",
    "a": "Before the silicone goes on",
    "w": [
      "After the final layer is set",
      "Only at delivery"
    ]
  },
  {
    "q": "What goes on the tray together with each silicone layer?",
    "a": "Silicone adhesive",
    "w": [
      "Petroleum jelly",
      "Water"
    ]
  },
  {
    "q": "What is the POP bow used for?",
    "a": "Indicating the occlusal plane",
    "w": [
      "Softening the tray",
      "Trimming the border"
    ]
  },
  {
    "q": "What is recorded together with the vertical dimension decision?",
    "a": "Centric relation",
    "w": [
      "The shade of the teeth",
      "The water temperature"
    ]
  }
] as const satisfies readonly QuizItem[],
  cues: [] as const,
  glossary: [
  {
    "term": "Open-mouth impression",
    "detail": "The patient keeps the mouth open while the loaded tray is in place. The video uses this for the upper arch."
  },
  {
    "term": "Closed-mouth impression",
    "detail": "The patient closes with the loaded tray in place. The video uses this for the lower arch."
  },
  {
    "term": "Tray-type silicone",
    "detail": "The first silicone layer, loaded into the tray (blue in the video)."
  },
  {
    "term": "Light-body silicone",
    "detail": "The thinner second layer that adds detail over the first layer."
  },
  {
    "term": "Shaping of tray (border molding)",
    "detail": "Pressing the softened tray in the mouth so its edge follows the patient's soft tissue."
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
    "detail": "A bow attached at the lips that shows the occlusal plane. A blue upright marker shows the center."
  }
] as const,
  cheat: [
  {
    "title": "1. Prepare the trays",
    "items": [
      "Hot water 70–75 °C (158–167 °F), about 1 minute",
      "Shape the tray in the mouth",
      "Trim the border with scissors",
      "Shape it again"
    ]
  },
  {
    "title": "2. Upper impression (open mouth)",
    "ordered": true,
    "items": [
      "Silicone adhesive + tray-type silicone",
      "Open-mouth impression",
      "Trim the border with a cross-cut denture bur",
      "Silicone adhesive + light-body silicone",
      "Open-mouth impression again"
    ]
  },
  {
    "title": "3. Lower impression (closed mouth)",
    "ordered": true,
    "items": [
      "Check vertical dimension first",
      "Silicone adhesive + tray-type silicone",
      "Closed-mouth impression",
      "Trim the border with a cross-cut denture bur",
      "Silicone adhesive + light-body silicone",
      "Closed-mouth impression again"
    ]
  },
  {
    "title": "4. Bite and POP bow",
    "items": [
      "Adjust vertical dimension",
      "Decide VD and record centric relation",
      "Apply the POP bow to indicate the occlusal plane"
    ]
  }
] as const,
};
